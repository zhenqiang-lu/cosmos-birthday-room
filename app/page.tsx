const planets = [
  { name: "ECHO-7", className: "signal signal-one" },
  { name: "NYX-04", className: "signal signal-two" },
  { name: "KEPLER", className: "signal signal-three" },
];

export default function Home() {
  return (
    <main className="universe">
      <div className="aurora" aria-hidden="true" />
      <div className="stars stars-small" aria-hidden="true" />
      <div className="stars stars-medium" aria-hidden="true" />
      <div className="stars stars-large" aria-hidden="true" />
      <div className="shooting-star shooting-star-one" aria-hidden="true" />
      <div className="shooting-star shooting-star-two" aria-hidden="true" />

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Cosmos 首页">
          <span className="brand-mark" aria-hidden="true" />
          COSMOS<span className="brand-dot">.</span>
        </a>
        <nav aria-label="主导航">
          <a href="#mission">任务</a>
          <a href="#signals">信号</a>
          <a href="#contact">坐标</a>
        </nav>
        <span className="live-status"><i /> LIVE ORBIT</span>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow"><span>深空观测站</span><b>ORBIT 0720</b></div>
        <h1>
          穿越<span>无垠</span>
          <br />抵达星辰之外
        </h1>
        <p className="intro">
          一次由纯粹光影驱动的星际远征。无需引擎，
          <br className="desktop-break" />只用 CSS 构筑一片正在呼吸的宇宙。
        </p>
        <a className="launch" href="#mission">
          开始探索
          <span aria-hidden="true">↗</span>
        </a>

        <div className="planet-system" aria-hidden="true">
          <div className="orbit orbit-outer"><i /></div>
          <div className="orbit orbit-mid"><i /></div>
          <div className="orbit orbit-inner"><i /></div>
          <div className="planet-glow" />
          <div className="planet">
            <div className="planet-light" />
            <div className="planet-band band-one" />
            <div className="planet-band band-two" />
            <div className="planet-shadow" />
          </div>
          <div className="ring ring-back" />
          <div className="ring ring-front" />
          <div className="moon" />
        </div>

        <div className="scroll-cue" aria-hidden="true">
          <span>SCROLL TO DESCEND</span><i />
        </div>
      </section>

      <section className="mission" id="mission">
        <div className="section-index">01 <span>/</span> MISSION LOG</div>
        <div className="mission-copy">
          <p>边界只存在于我们停止想象的地方。</p>
          <h2>我们捕捉那些<br /><em>来自寂静深处的光。</em></h2>
        </div>
        <div className="telemetry" aria-label="任务数据">
          <div><strong>13.8B</strong><span>宇宙年龄 / 年</span></div>
          <div><strong>∞</strong><span>待探索坐标</span></div>
          <div><strong>299K</strong><span>光速 / KM·S⁻¹</span></div>
        </div>
      </section>

      <section className="signals" id="signals">
        <div className="section-index">02 <span>/</span> SIGNALS FOUND</div>
        <div className="signal-grid">
          {planets.map((planet, index) => (
            <article className={planet.className} key={planet.name}>
              <span className="signal-number">0{index + 1}</span>
              <div className="mini-orbit"><i /></div>
              <div className="mini-planet" aria-hidden="true" />
              <div className="signal-meta">
                <h3>{planet.name}</h3>
                <p>未知频率 · 信号稳定</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer id="contact">
        <p>THE UNIVERSE IS LISTENING.</p>
        <span>© 2026 COSMOS OBSERVATORY</span>
      </footer>
    </main>
  );
}
