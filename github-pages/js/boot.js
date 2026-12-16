import { mountGame } from './main.js'

mountGame(document.querySelector('canvas'), key => './assets/audio/'+key+'.wav')
