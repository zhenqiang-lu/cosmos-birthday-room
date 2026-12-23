// Cosine-weighted hemispherical integration on the actual apartment meshes.
// Reuse the first pass to approximate one diffuse bounce by barycentric lookup.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <atomic>
#include <thread>
using namespace std;
struct V {
  float x,y,z;
  float get(int a)const{return a==0?x:(a==1?y:z);}
  V operator+(V p)const{return {x+p.x,y+p.y,z+p.z};}
  V operator-(V p)const{return {x-p.x,y-p.y,z-p.z};}
  V operator*(float k)const{return {x*k,y*k,z*k};}
  float dot(V p)const{return x*p.x+y*p.y+z*p.z;}
  V cross(V p)const{return {y*p.z-z*p.y,z*p.x-x*p.z,x*p.y-y*p.x};}
  V unit()const{return *this*(1.f/sqrtf(max(1e-16f,dot(*this))));}
};
struct Tri {int a,b,c;};
struct Lamp {V p,rgb; float r;};
struct Ray {V p,d,inv;float t=100,u=0,v=0;int hit=-1;};
struct Node {
  V lo{99,99,99},hi{-99,-99,-99};
  int first,last,left=-1,right=-1,axis;
  void extend(V p){
    lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};
    hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)};
  }
  bool intersects(const Ray& r)const{
    V a=lo-r.p,b=hi-r.p;
    float x=a.x*r.inv.x, X=b.x*r.inv.x,y=a.y*r.inv.y,Y=b.y*r.inv.y,z=a.z*r.inv.z,Z=b.z*r.inv.z;
    return max(max(min(x,X),min(y,Y)),max(.0001f,min(z,Z)))<=min(min(max(x,X),max(y,Y)),min(r.t,max(z,Z)));
  }
};
vector<Node> tree;
vector<V> pos,normal,firstPass,light;
vector<Tri> tri;
vector<Lamp> lamps;
int build(int first,int last) {
  int n=tree.size();
  tree.emplace_back();
  Node b;
  for(int i=first;i<last;i++){
    auto f=tri[i];
    b.extend(pos[f.a]);b.extend(pos[f.b]);b.extend(pos[f.c]);
  }
  b.first=first;b.last=last;
  if(last-first>8){
    V d=b.hi-b.lo;
    b.axis=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);
    auto center=[&](const Tri& f){return (pos[f.a]+pos[f.b]+pos[f.c]).get(b.axis);};
    float pivot=1.5f*(b.lo+b.hi).get(b.axis);
    int mid=partition(tri.begin()+first,tri.begin()+last,[&](Tri f){return center(f)<pivot;})-tri.begin();
    if(mid<=first||mid>=last)mid=(first+last)/2;
    b.left=build(first,mid);
    b.right=build(mid,last);
  }
  tree[n]=b;
  return n;
}
void trace(int n,Ray& ray){
  const Node& node=tree[n];
  if(!node.intersects(ray))return;
  if(node.left>=0){
    bool reverse=ray.d.get(node.axis)<0;
    trace(reverse?node.right:node.left,ray);
    trace(reverse?node.left:node.right,ray);
    return;
  }
  for(int i=node.first;i<node.last;i++){
    const Tri& f=tri[i];
    V a=pos[f.a],e=pos[f.b]-a,g=pos[f.c]-a,h=ray.d.cross(g);
    float det=e.dot(h);
    if(abs(det)<1.e-10f)continue;
    V s=ray.p-a;
    float u=s.dot(h)/det;
    if(u<0||u>1)continue;
    V q=s.cross(e);
    float v=ray.d.dot(q)/det;
    if(v<0||v+u>1)continue;
    float t=g.dot(q)/det;
    if(t>0.0001f&&t<ray.t){ray.t=t;ray.u=u;ray.v=v;ray.hit=i;}
  }
}
float inv(float x){return abs(x)<1.e-8f?1.e8f:1.f/x;}
template<class F>void parallel(F callback) {
  atomic<int> next(0);
  vector<thread> workers;
  for(unsigned k=0;k<max(2u,thread::hardware_concurrency())-1;k++) workers.emplace_back([&](){
    for(;;){
      int start=next.fetch_add(128);
      if(start>=int(pos.size()))break;
      for(int i=start;i<min(start+128,int(pos.size()));i++)callback(i);
    }
  });
  for(auto& t:workers)t.join();
}
void smooth(vector<V>& field) {
  vector<V> accum(field.size());
  vector<int> weight(field.size());
  for(auto f:tri){
    accum[f.a]=accum[f.a]+field[f.b]+field[f.c];
    accum[f.b]=accum[f.b]+field[f.c]+field[f.a];
    accum[f.c]=accum[f.c]+field[f.a]+field[f.b];
    weight[f.a]+=2;weight[f.b]+=2;weight[f.c]+=2;
  }
  for(size_t i=0;i<field.size();i++)if(weight[i])field[i]=field[i]*.68f+accum[i]*(.32f/weight[i]);
}
void pass(int samples,bool indirect){
  vector<V> directions;
  for(int i=0;i<samples;i++){
    float a=i*2.39996323f+(indirect?.78f:0.f),r=sqrtf((i+.5f)/samples);
    directions.push_back({r*cosf(a),r*sinf(a),sqrtf(1-r*r)});
  }
  parallel([&](int i){
    V N=normal[i],p=pos[i]+N*.007f;
    if(p.y<-.001||p.y>3.11f||p.z<0||p.z>12||p.x<0||p.x>20)return;
    V T=N.cross(abs(N.y)<.91f?V{0,1,0}:V{0,0,1}).unit(),B=N.cross(T);
    V sum{0,0,0};
    for(auto v:directions){
      V d=T*v.x+B*v.y+N*v.z;
      Ray r{p,d,{inv(d.x),inv(d.y),inv(d.z)}};
      trace(0,r);
      if(indirect){
        if(r.hit>=0){
          auto f=tri[r.hit];
          V lit=firstPass[f.a]*(1-r.u-r.v)+firstPass[f.b]*r.u+firstPass[f.c]*r.v;
          sum=sum+lit*(.57f*(.35f+.65f*min(r.t*3,1.f)));
        }
      }else if(r.hit<0){
        sum=sum+V{3.51f,3.75f,4.01f}*(1+.39f*d.y);
      }else{
        float weight=1.f-.96f/(1+r.t*3.75f);
        sum=sum+V{.405f,.393f,.368f}*weight;
      }
    }
    sum=sum*(1.f/samples);
    if(!indirect){
      for(auto l:lamps){
        auto delta=l.p-p;
        float dist2=delta.dot(delta);
        if(dist2>l.r*l.r*4)continue;
        float scale=dist2/(l.r*l.r);
        float amount=(.065f+.935f*max(0.f,N.dot(delta.unit())))*max(0.f,1-scale*.25f)/(1.f+scale*3);
        sum=sum+l.rgb*amount;
      }
    }
    (indirect?light:firstPass)[i]=sum;
  });
  for(int i=0;i<(indirect?3:2);i++)smooth(indirect?light:firstPass);
}
template<class T>void readData(FILE* file,vector<T>& out,int count){
  out.resize(count);
  if(int(fread(out.data(),sizeof(T),count,file))!=count)exit(2);
}
int main(int argc,char** argv){
  FILE* f=fopen("model","rb");
  if(!f||argc!=2)return 1;
  int counts[3];
  if(fread(counts,sizeof(int),3,f)!=3)return 1;
  readData(f,pos,counts[0]);readData(f,normal,counts[0]);readData(f,tri,counts[1]);readData(f,lamps,counts[2]);
  fclose(f);
  firstPass.resize(pos.size());light.resize(pos.size());
  build(0,int(tri.size()));
  int samples=max(4,atoi(argv[1]));
  pass(samples,false);
  puts("Daylight sampled");fflush(stdout);
  pass(max(8,samples/3),true);
  f=fopen("lighting","wb");
  for(size_t i=0;i<pos.size();i++){
    V c=firstPass[i]+light[i];
    for(int j=0;j<3;j++)fputc(int(min(255.f,120*sqrtf(max(.05f,c.get(j))))+.5f),f);
  }
  fclose(f);
}
