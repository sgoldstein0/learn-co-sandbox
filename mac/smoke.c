// No external models, images, movies or audio. The display owner runs on
// the main thread. The shader loader and uniform tables come from Entail.
static void e_movieClose(void){}
static int e_PlaySoundA(const void *p,void *inst,unsigned flags){return 0;}

static int sample(int r,int g,int b){
 unsigned char pix[4]={0};
 e_glReadBuffer(GL_BACK);
 e_glReadPixels(480,270,1,1,GL_RGBA,GL_UNSIGNED_BYTE,pix);
 if(traceFD37>=0)dprintf(traceFD37,"%d rgb-%u-%u-%u\n",e_displayElapsed37(),pix[0],pix[1],pix[2]);
 return !e_glGetError() && abs(pix[0]-r)<=1 && abs(pix[1]-g)<=1 && abs(pix[2]-b)<=1;
}

static int scene(void){
 unsigned vao[2],buffers[2];
 e_glGenVertexArrays(2,vao);
 e_glGenBuffers(2,buffers);
 e_glViewport(0,0,960,540);
 e_glDisable(GL_DITHER);
 e_glDisable(GL_DEPTH_TEST);
 e_glDisable(GL_BLEND);

 // Orthographic coverage in the elevation pass. The other two vertices
 // extend beyond the clip planes. The shader must retain the centre.
 const float face[3][10]={
  {-128,0,-128, 0,1,0, 0,0,0,3},
  { 384,0,-128, 0,1,0, 1,0,0,3},
  {-128,0, 384, 0,1,0, 0,1,0,3}
 };
 e_glBindVertexArray(vao[0]);
 e_glBindBuffer(GL_ARRAY_BUFFER,buffers[0]);
 e_glBufferData(GL_ARRAY_BUFFER,sizeof face,(void*)face,GL_STATIC_DRAW);
 for(int j=0;j<3;j++){
  e_glEnableVertexAttribArray(j);
  e_glVertexAttribPointer(j,j==2?4:3,GL_FLOAT,0,40,(void*)(uintptr_t)(j*12));
 }
 e_use41(e_landProgram37);
 e_set41(2,0,0,0,3);
 e_glClear(GL_COLOR_BUFFER_BIT);
 e_glDrawArrays(GL_TRIANGLES,0,3);
 if(!sample(255,255,255))return 32;
 trace37("clipped-ground");

 // Same 24-byte input as the production HUD. No textures are required for layer zero.
 struct HUD {int pos[4];unsigned char color[4];int mode;};
 _Static_assert(sizeof(struct HUD)==24,"HUD vertex");
 const struct HUD panel[]={
  {{0,0,0,0},{32,128,223,255},0},
  {{2880,0,0,0},{32,128,223,255},0},
  {{0,1620,0,0},{32,128,223,255},0}
 };
 e_glBindVertexArray(vao[1]);
 e_glBindBuffer(GL_ARRAY_BUFFER,buffers[1]);
 e_glBufferData(GL_ARRAY_BUFFER,sizeof panel,(void*)panel,GL_STATIC_DRAW);
 for(int j=0;j<3;j++)e_glEnableVertexAttribArray(j);
 e_glVertexAttribPointer(0,4,GL_INT,0,24,0);
 e_glVertexAttribPointer(1,4,GL_UNSIGNED_BYTE,1,24,(void*)16);
 e_glVertexAttribPointer(2,1,GL_INT,0,24,(void*)20);
 e_use41(e_uiProgram);
 e_glDrawArrays(GL_TRIANGLES,0,3);
 if(!sample(32,128,223))return 33;
 e_use41(0);
 DO(ctx37,"flushBuffer");
 trace37("rendered");
 return 0;
}
int main(int argc,char **argv){
 alarm(1060);
 const char *test=argc>1?argv[1]:"close";
#ifdef DELAY_TEST
 cancelTest=strcmp(test,"cancel")==0;
#endif
 int code=e_beginHost37();
 if(code)return code;
 code=e_startDisplay37();
 if(code==126){trace37("cancelled");e_endHost37();return 0;}
 if(!code){
  trace37("linking");
  code=e_programs();
  for(int i=0;!code&&i<8;i++)if(!e_programIds41[i])code=36;
  if(!code)trace37("eight-programs");
 }
 if(!code){
  e_ShowWindow(window37,1);
  code=scene();
 }
 if(!code){
  uint64_t stop=ns37()+(!strcmp(test,"quit")?28000ULL:2200ULL)*1000000;
  while(ns37()<stop){
   if(e_openingEvents37())break;
   e_rest37(10);
  }
  if(!strcmp(test,"quit")){code=42;}
  else{
   PUT(window37,"performClose:",0);
   if(SEND(signed char,window37,"isVisible"))code=43;
   else trace37("window-closed");
  }
 }
 if(code&&traceFD37>=0)dprintf(traceFD37,"%d error-%d\n",e_displayElapsed37(),code);
 e_endHost37();return code;
}
