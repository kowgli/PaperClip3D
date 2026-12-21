// The simulation follows elapsed time, never the number of rendered frames.
// Keep deadlines in game milliseconds so the reference timer order is stable.
const gameClock = (() => {
  const timers = new Set();
  let time=0, target=0, previous=performance.now(), speed=1;
  function schedule(fn,delay,repeat){
    const job={fn,delay,repeat,due:time+delay,lastPaint:-Infinity};
    timers.add(job);
    return job;
  }
  const clock={
    paint:true,
    get speed(){return speed},
    get behind(){return target-time>Math.max(50,speed*20)},
    set speed(value){speed=value;previous=performance.now();target=time},
    setInterval:(fn,ms)=>schedule(fn,ms,true),
    setTimeout:(fn,ms)=>schedule(fn,ms,false),
    clearInterval:job=>timers.delete(job)
  };
  function pump(){
    const start=performance.now();
    const elapsed=start-previous;previous=start;
    if(!speed)return;
    // Keep elapsed time through foreground stalls. Do not accrue unbounded
    // offline progress if the browser suspends a background tab.
    target+=speed*(document.hidden?Math.min(elapsed,250):elapsed);
    let count=0, end=target;
    try{
      while(true){
        let job;
        for(const candidate of timers)if(!job||candidate.due<job.due)job=candidate;
        if(!job||job.due>end){time=end;break}
        time=job.due;
        if(job.repeat)job.due+=job.delay;else timers.delete(job);
        // Sample only presentation work; every simulation tick still runs.
        clock.paint=!job.repeat || (job.due>end && (job.delay!==10 || start-job.lastPaint>=30));
        if(clock.paint)job.lastPaint=start;
        job.fn();
        // Yield without throwing away outstanding ticks. Leave a final small
        // window for each fast timer to present its current state.
        if(end===target && ++count%64===0 && performance.now()-start>7)end=Math.min(target,time+16);
      }
    }finally{clock.paint=true}
  }
  setInterval(pump,10);
  return clock;
})();
window.gameClock=gameClock;
