/* Quitar el ruido de fondo de una voz (RNNoise). El mismo archivo sirve para exportar, en la página,
   y para escuchar el resultado al momento, dentro del procesador de sonido del navegador. */
class RnVoz{
  constructor(bytes){
    let mem;const m=new WebAssembly.Instance(new WebAssembly.Module(bytes),{env:{
      emscripten_memcpy_big:(d,s,n)=>{new Uint8Array(mem.buffer).copyWithin(d,s,s+n)},
      emscripten_resize_heap:n=>{try{mem.grow(Math.ceil((n-mem.buffer.byteLength)/65536));return 1}catch(e){return 0}},
      __assert_fail:()=>{throw new Error("rnnoise")}}}).exports;
    mem=m.memory;m.emscripten_stack_init?.();m.__wasm_call_ctors();this.m=m;this.p=m.malloc(RnVoz.N*4);this.st=m.rnnoise_create(0);
    this.last=new Float32Array(RnVoz.N);
  }
  /* un bloque de N muestras, en su sitio; k = cuánto ruido se quita (0 a 1). Sale con N muestras de retraso. Devuelve lo segura que está de oír una voz (0 a 1) */
  run(x,k){
    const N=RnVoz.N,h=()=>new Float32Array(this.m.memory.buffer,this.p,N);let b=h();for(let i=0;i<N;i++)b[i]=x[i]*32768;
    const p=this.m.rnnoise_process_frame(this.st,this.p,this.p);b=h();const l=this.last;
    for(let i=0;i<N;i++){const v=x[i];x[i]=l[i]*(1-k)+b[i]/32768*k;l[i]=v}
    return p;
  }
  end(){if(this.st){this.m.rnnoise_destroy(this.st);this.m.free(this.p);this.st=0}}
}
RnVoz.N=480;
if(typeof registerProcessor==="function")registerProcessor("rn-voz",class extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[{name:"k",defaultValue:0,minValue:0,maxValue:1,automationRate:"k-rate"}]}
  constructor(o){super();const b=o.processorOptions.wasm,N=RnVoz.N;this.c=[0,1].map(()=>({r:new RnVoz(b),i:new Float32Array(N),o:new Float32Array(N)}));this.n=0;this.port.onmessage=()=>{this.off=1;this.c.forEach(q=>q.r.end())}}
  process(I,O,P){
    if(this.off)return false;const N=RnVoz.N,k=P.k[0],a=I[0],z=O[0],L=z[0].length;
    for(let i=0;i<L;i++){this.c.forEach((q,c)=>{if(!z[c])return;const x=a[c]||a[0];z[c][i]=q.o[this.n];q.i[this.n]=x?x[i]:0});
      if(++this.n===N){this.n=0;this.c.forEach(q=>{q.r.run(q.i,k);const t=q.o;q.o=q.i;q.i=t})}}
    return true;
  }
});
