/* Liga tudo, na ordem certa. */
Expansion.init();TutorialGuide.init();Interface.init()
resetGame(Progress.data.chapter);loadRun();paused=true
Session.init();Interface.applySettings();Interface.all()
addEventListener('resize',Field.resize);new ResizeObserver(Field.resize).observe(document.querySelector('.dock'))
document.fonts?.ready.then(Field.resize)
requestAnimationFrame(t=>{last=t;frame(t)})
