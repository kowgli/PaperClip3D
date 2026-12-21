// Use wall time, not the simulation clock: holding a button should feel the
// same at every game speed. Native clicks still handle taps and keyboard input.
export function installHoldControls(){
  const selector='aside button, #projectListTop button, #slower, #faster, #minus, #plus';
  let press=null, suppress=null;
  function cancel(){
    if(!press)return;
    clearTimeout(press.timer);
    press.button.classList.remove('repeating');
    press=null;
  }
  function overButton({button,x,y}){
    return button.contains(document.elementFromPoint(x,y));
  }
  function repeat(){
    const state=press;
    if(!state)return;
    const {button}=state;
    if(button.disabled || !button.isConnected || button.closest('[inert]') ||
       document.hidden || document.body.classList.contains('paused') || !overButton(state)){
      cancel();return;
    }
    suppress=button;
    button.classList.add('repeating');
    button.click();
    if(press===state)state.timer=setTimeout(repeat,125);
  }
  document.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0)return;
    cancel();suppress=null;
    const button=event.target.closest(selector);
    if(!button || button.disabled || button.matches('#btnQcompute,[id^="btnToggle"]'))return;
    press={button,id:event.pointerId,x:event.clientX,y:event.clientY,timer:setTimeout(repeat,350)};
  },true);
  document.addEventListener('pointermove',event=>{
    if(press?.id!==event.pointerId)return;
    press.x=event.clientX;press.y=event.clientY;
    if(!(event.buttons&1)||!overButton(press))cancel();
  },true);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    window.addEventListener(type,event=>{if(press?.id===event.pointerId)cancel()},true);
  }
  document.addEventListener('pointerleave',cancel);
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',cancel);
  document.addEventListener('contextmenu',event=>{
    if(press?.button.contains(event.target))event.preventDefault();
  });
  document.addEventListener('click',event=>{
    // Only swallow the physical release after repeats, not button.click().
    if(event.detail>0 && suppress?.contains(event.target)){
      event.preventDefault();event.stopImmediatePropagation();suppress=null;
    }
  },true);
  return cancel;
}
