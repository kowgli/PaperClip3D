// Integrate the supplied scripts without modifying ref/. Preserve simulation
// steps, but omit redundant presentation work within one compressed batch.
module.exports=function adapt(name,source){
  let code=source.replace(/\b(?:window\.)?(setTimeout|setInterval|clearInterval)\(/g,'gameClock.$1(');
  function change(pattern,replacement){
    const updated=code.replace(pattern,replacement);
    if(updated===code)throw Error('Reference integration point missing: '+pattern);
    code=updated;
  }
  if(name==='combat'){
    change('ClearFrame();','if(!battles.length)return; if(gameClock.paint)ClearFrame();');
    change(/^(\s*)context\.fill/gm,'$1if(gameClock.paint)context.fill');
  }
  if(name!=='main')return code;
  // Keep the tournament highlight state, but let the theme control contrast.
  change(/(payoffCell[AB]{2}Element)\.style\.backgroundColor = "LightGrey";/g,"$1.classList.add('payoff-active');");
  change(/(payoffCell[AB]{2}Element)\.style\.backgroundColor = "white";/g,"$1.classList.remove('payoff-active');");
  change(/\/\/ Auto-Save\s+saveTimer\+\+;[\s\S]*?saveTimer = 0;\s*}/,'// Autosave runs on the unpaused wall clock in world.js.');
  change('function buttonUpdate(){',`function buttonUpdate(){
    if(!gameClock.paint){
      qFade-=.001;
      if(funds>=5)autoClipperFlag=1;
      if(!humanFlag){investmentEngineFlag=0;wireBuyerFlag=0}
      probeUsedTrust=probeSpeed+probeNav+probeRep+probeHaz+probeFac+probeHarv+probeWire+probeCombat;
      if(resultsFlag==1 && autoTourneyFlag==1 && autoTourneyStatus==1 && tournamentResultsTableElement.style.display==''){
        if(++resultsTimer>=300 && operations>=tourneyCost){newTourney();runTourney();resultsTimer=0}
      }
      return;
    }`);
  for(const fn of ['updateStats','updateDroneButtons'])change(`function ${fn}(){`,`function ${fn}(){if(!gameClock.paint)return;`);
  change('if (projects[i].trigger() && (projects[i].uses > 0))','if (projects[i].uses > 0 && projects[i].trigger())');
  change('for(var i = 0; i < activeProjects.length; i++){','if(!gameClock.paint)return; for(var i = 0; i < activeProjects.length; i++){');
  // Shorten the quantum timing window without changing the base roll or
  // global tick frequency. Slow motion must not prolong a favorable peak.
  change('qClock = qClock+.01;', 'qClock += .02 / Math.min(1, gameClock.speed);');
  change(/var qq = Math.ceil\(q\*360\);[\s\S]*?qCompDisplayElement.innerHTML = "qOps: "[^;]+;/, `const roll = Math.ceil(q*360);
        const before = Math.floor(standardOps + Math.floor(tempOps));
        const room = Math.max(0, memory*1000 - standardOps);
        standardOps += Math.min(roll, room);
        // Dampen the excess only, never let a partially full bank make the
        // temporary pool negative. There is no ceiling or click cooldown.
        if (roll > room) {
            const gain = Math.ceil((roll-room)/(5+tempOps/100));
            tempOps += gain;
            opFade = .01;
            opFadeTimer = 0;
        }
        const delta = Math.floor(standardOps + Math.floor(tempOps)) - before;
        qCompDisplayElement.textContent = 'qOps: ' + (delta>0?'+':'') + formatWithCommas(delta);`);
  change('tempOps = Math.round(tempOps - opFade);','tempOps = Math.max(0, Math.round(tempOps - opFade));');
  change('qChipsElements[i].style.opacity=qChips[i].value;', 'if(gameClock.paint)qChipsElements[i].style.opacity=qChips[i].value;');
  // Only batch writes in continuous updates. One-shot purchases, messages and
  // project effects still update their text even on intermediate ticks.
  code=code.replace(/function (clipClick|updatePower|updateSwarm|exploreUniverse|acquireMatter|processMatter|encounterHazards|spawnProbes|spawnFactories|spawnHarvesters|spawnWireDrones|drift)\([^)]*\)\s*\{[\s\S]*?(?=\n\s*function |\/\/ CHECK FOR SAVES)/g,block=>block.replace(/^([ \t]*)(\w+Element\.(?:innerHTML|style\.display|disabled)\s*=)/gm,'$1if(gameClock.paint)$2'));
  return code;
};
