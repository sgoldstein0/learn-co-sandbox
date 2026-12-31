// Foundry macOS host. Window, input capture release and OpenGL lifecycle.
// Tests use a disposable timing marker. The host opens no network connections.
// Compile with DELAY_TEST for synthetic service latency and close tests.
#include <stdio.h>
#include <signal.h>
#include <OpenGL/gl3.h>
static int e_isTest;
static void e_writeBlock(const void *p,int n){if(n>0&&n<=2047)fwrite(p,1,n,stderr);}
static void *e_surface,*e_context;
#ifdef DELAY_TEST
static int cancelTest;
#endif
/* Darwin platform ABI for machine records, built as part of a single TU.
   Apple types that cross the ObjC boundary have explicit, non-variadic signatures. */
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <dlfcn.h>
#include <sys/stat.h>
#include <unistd.h>
#include <errno.h>
#include <time.h>
#include <fcntl.h>
typedef void *Obj;
typedef struct { double x,y; } Point37;
typedef struct { Point37 origin, size; } Box37;
typedef struct { int64_t value; int32_t scale; uint32_t flags; int64_t epoch; } Time37;
_Static_assert(sizeof(Time37)==24 && sizeof(Box37)==32 && sizeof(long)==8,"LP64");
static Obj (*class37)(const char*);
static Obj (*sel37)(const char*);
static void *dispatch37;
static Obj pool37,app37,window37,view37,ctx37,sound37,player37,movie37,mode37;
static int close37,captured37,shown37,hasFocus37,oldw37,oldh37;
static int (*associate37)(int);
static char content37[1024],profile37[1024];
#define SEND(R,p,s) ((R(*)(Obj,Obj))dispatch37)((p),sel37(s))
#define ONE(R,p,s,T,x) ((R(*)(Obj,Obj,T))dispatch37)((p),sel37(s),(x))
#define OBJ(p,s) SEND(Obj,p,s)
#define DO(p,s) SEND(void,p,s)
#define PUT(p,s,x) ONE(void,p,s,Obj,x)
#define BOOL37(p,s,x) ONE(void,p,s,signed char,x)
#define SETI(p,s,x) ONE(void,p,s,long,x)
#define NEW37(s) OBJ(class37(s),"new")
static Obj string37(const char *str){return ONE(Obj,class37("NSString"),"stringWithUTF8String:",const char*,str);}

static void release37(Obj *ptr){if(*ptr){DO(*ptr,"release");*ptr=0;}}
static uint64_t ns37(void){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return (uint64_t)t.tv_sec*1000000000+t.tv_nsec;}
static unsigned e_GetTickCount(void){return (unsigned)(ns37()/1000000);}
static int e_QueryPerformanceFrequency(long long *p){*p=1000000;return 1;}
static int e_QueryPerformanceCounter(long long *p){*p=(long long)(ns37()/1000);return 1;}
static void e_rest37(unsigned ms){usleep(ms*1000);}

void (*e_glViewport)(int ,int ,int ,int );
void (*e_glClear)(int );
void (*e_glDepthMask)(int );
void (*e_glEnable)(int );
void (*e_glDisable)(int );
void (*e_glDrawArrays)(int ,int ,int );
void (*e_glReadPixels)(int ,int ,int ,int ,int ,int ,void *);
int (*e_glGetError)(void);
void (*e_glFinish)(void);
void (*e_glBindTexture)(int ,int );
void (*e_glGenTextures)(int ,void *);
void (*e_glTexImage2D)(int ,int ,int ,int ,int ,int ,int ,int ,void *);
void (*e_glTexParameteri)(int ,int ,int );
void (*e_glDrawBuffer)(int );
void (*e_glReadBuffer)(int );
void (*e_glBlendFunc)(int ,int );
int (*e_glGetUniformLocation)(int ,const char *);
void (*e_glUniform1i)(int ,int );
void (*e_glGenVertexArrays)(int ,void *);
void (*e_glBindVertexArray)(int );
void (*e_glEnableVertexAttribArray)(int );
void (*e_glVertexAttribPointer)(int ,int ,int ,int ,int ,void *);
void (*e_glDrawArraysInstanced)(int ,int ,int ,int );
void (*e_glVertexAttribDivisor)(int ,int );
void (*e_glGetIntegerv)(int ,void *);
int (*e_glCreateShader)(int );
void (*e_glShaderSource)(int ,int ,void *,void *);
void (*e_glCompileShader)(int );
void (*e_glGetShaderiv)(int ,int ,void *);
void (*e_glGetShaderInfoLog)(int ,int ,void *,void *);
void (*e_glDeleteShader)(int );
int (*e_glCreateProgram)(void);
void (*e_glAttachShader)(int ,int );
void (*e_glLinkProgram)(int );
void (*e_glGetProgramiv)(int ,int ,void *);
void (*e_glGetProgramInfoLog)(int ,int ,void *,void *);
void (*e_glUseProgram)(int );
void (*e_glUniform4i)(int ,int ,int ,int ,int );
void (*e_glActiveTexture)(int );
void (*e_glGenerateMipmap)(int );
void (*e_glGenBuffers)(int ,void *);
void (*e_glBindBuffer)(int ,int );
void (*e_glBufferData)(int ,long long ,void *,int );
void (*e_glGenFramebuffers)(int ,void *);
void (*e_glBindFramebuffer)(int ,int );
void (*e_glFramebufferTexture2D)(int ,int ,int ,int ,int );
int (*e_glCheckFramebufferStatus)(int );
static int e_beginHost37(void){
 void *objc=dlopen("/usr/lib/libobjc.A.dylib",RTLD_NOW|RTLD_LOCAL);
 if(!objc||!dlopen("/System/Library/Frameworks/AppKit.framework/AppKit",RTLD_NOW|RTLD_LOCAL))return 101;
 class37=dlsym(objc,"objc_getClass");sel37=dlsym(objc,"sel_registerName");dispatch37=dlsym(objc,"objc_msgSend");
 if(!class37||!sel37||!dispatch37)return 102;
 pool37=NEW37("NSAutoreleasePool");
 // Write stage numbers only into the empty marker beside this test bundle.
 Obj root=OBJ(OBJ(OBJ(class37("NSBundle"),"mainBundle"),"bundlePath"),"stringByDeletingLastPathComponent");
 const char *path=SEND(const char*,root,"fileSystemRepresentation");
 if(!path||strlen(path)+2>=sizeof profile37)return 103;
 snprintf(profile37,sizeof profile37,"%s/",path);
 return 0;
}
/* One native pixel format request per process. No AppKit objects or shader
   state cross the thread boundary. Late replies belong to the worker. */
#include <stdatomic.h>
typedef struct _CGLPixelFormatObject *Format37;
typedef int (*PickFormat37)(const unsigned *,Format37 *,int *);
typedef void (*DropFormat37)(Format37);
enum { Waiting37=0, Ready37=1, Failed37=2, Abandoned37=3, Taken37=4 };
typedef struct {
 PickFormat37 choose;
 DropFormat37 release;
 _Atomic int state;
 Format37 format;
} FormatRequest37;

static void *selectFormat37(void *context){
 FormatRequest37 *r=context;
 const unsigned attrs[]={99,0x4100,5,8,24,12,24,0};
 Format37 candidate=0;
 int count=0;
#ifdef DELAY_TEST
 // Each test starts a new process with fresh request state.
 sleep(6);
#endif
 int code=r->choose(attrs,&candidate,&count);
 if(code || count<=0 || !candidate){
  if(candidate)r->release(candidate);
  int pending=Waiting37;
  atomic_compare_exchange_strong(&r->state,&pending,Failed37);
  return 0;
 }
 r->format=candidate;
 int pending=Waiting37;
 if(!atomic_compare_exchange_strong(&r->state,&pending,Ready37)){
  r->release(candidate);
 }
 return 0;
}
static Format37 takeFormat37(FormatRequest37 *r){
 int ready=Ready37;
 if(!atomic_compare_exchange_strong(&r->state,&ready,Taken37))return 0;
 return r->format;
}
static void abandonFormat37(FormatRequest37 *r){
 int old=atomic_exchange(&r->state,Abandoned37);
 if(old==Ready37)r->release(r->format);
}

/* Apple startup ABI. The Entail entry point owns deadlines and sequencing.
   The worker has process lifetime storage and never enters Cocoa. */
#include <pthread.h>
static FormatRequest37 displayRequest37;
static void *displayGL37;
static Obj notice37,noticeLabel37;
static int noticePhase37;
static uint64_t displayStart37;
static int e_displayElapsed37(void){
 return (int)((ns37()-displayStart37)/1000000);
}

// In the test runner, a fresh, empty marker file opts into timings.
// Never create a file, write into the bundle, or follow a symlink.
static int traceFD37=-1;
static void trace37(const char *phase){
 if(traceFD37>=0)dprintf(traceFD37,"%d %s\n",e_displayElapsed37(),phase);
}
static void traceOpen37(void){
 char path[1100];
 int n=snprintf(path,sizeof path,"%s.launch-test",profile37);
 if(n<1||n>=sizeof path)return;
 int fd=open(path,O_WRONLY|O_APPEND|O_CLOEXEC|O_NONBLOCK|O_NOFOLLOW);
 if(fd<0)return;
 struct stat st;
 if(fstat(fd,&st)||!S_ISREG(st.st_mode)||st.st_size||st.st_uid!=geteuid()||
    st.st_nlink!=1||(st.st_mode&0777)!=0600){close(fd);return;}
 traceFD37=fd;trace37("request");
}
static void traceClose37(void){
 if(traceFD37>=0){trace37("closed");close(traceFD37);traceFD37=-1;}
}
// The red close button returns from the game loop. A system Quit can instead
// terminate inside sendEvent: and never return from AppKit. Drain both paths.
static void e_ReleaseCapture(void);
static void e_movieClose(void);
static int e_PlaySoundA(const void*,void*,unsigned);
static void drainDisplay37(void){
 trace37("closing");
 e_ReleaseCapture();e_movieClose();e_PlaySoundA(0,0,0);
 if(ctx37){
  DO(class37("NSOpenGLContext"),"clearCurrentContext");
  DO(ctx37,"clearDrawable");release37(&ctx37);
 }
 traceClose37();
}
static Obj observer37;
static void willQuit37(Obj receiver,Obj selector,Obj event){
 trace37("appkit-quit");
 drainDisplay37();
}
static int watchQuit37(void){
 void *objc=dlopen("/usr/lib/libobjc.A.dylib",RTLD_NOW|RTLD_LOCAL);
 void *kit=dlopen("/System/Library/Frameworks/AppKit.framework/AppKit",RTLD_NOW|RTLD_LOCAL);
 if(!objc||!kit)return 0;
 Obj (*subclass)(Obj,const char*,size_t)=dlsym(objc,"objc_allocateClassPair");
 signed char (*add)(Obj,Obj,void(*)(Obj,Obj,Obj),const char*)=dlsym(objc,"class_addMethod");
 void (*publish)(Obj)=dlsym(objc,"objc_registerClassPair");
 Obj *name=dlsym(kit,"NSApplicationWillTerminateNotification");
 if(!subclass||!add||!publish||!name||!*name)return 0;
 Obj cls=subclass(class37("NSObject"),"GLCheckExitObserver",0);
 Obj sel=sel37("willQuit37:");
 if(!cls||!add(cls,sel,willQuit37,"v@:@"))return 0;
 publish(cls);
 observer37=OBJ(cls,"new");
 Obj center=OBJ(class37("NSNotificationCenter"),"defaultCenter");
 if(!center||!observer37)return 0;
 ((void(*)(Obj,Obj,Obj,Obj,Obj,Obj))dispatch37)(center,
  sel37("addObserver:selector:name:object:"),observer37,sel,*name,app37);
 return 1;
}
static void unwatchQuit37(void){
 if(observer37){
  PUT(OBJ(class37("NSNotificationCenter"),"defaultCenter"),"removeObserver:",observer37);
  release37(&observer37);
 }
}
static void dismissNotice37(void){
 if(notice37){
  DO(notice37,"close");
  release37(&notice37);
  noticeLabel37=0;
 }
}
static void e_notice37(int phase){
 if(phase==noticePhase37)return;
 noticePhase37=phase;
 if(phase==0){dismissNotice37();return;}
 const char *message=phase==1?"Starting the graphics system...":
  (phase==2?"Waiting for macOS to finish setting up OpenGL. You can close this window to cancel.":
  "Graphics setup did not finish. Closing the test window.");
 fprintf(stderr,"Display startup %d ms, stage %d\n",e_displayElapsed37(),phase);
 if(phase==3)trace37("unavailable");
 if(e_isTest)return;
 if(!notice37){
  Box37 b={{0,0},{438,98}},label={{22,12},{394,68}};
  notice37=((Obj(*)(Obj,Obj,Box37,unsigned long,unsigned long,signed char))dispatch37)(
   OBJ(class37("NSWindow"),"alloc"),sel37("initWithContentRect:styleMask:backing:defer:"),b,3,2,0);
  if(!notice37)return;
  BOOL37(notice37,"setReleasedWhenClosed:",0);
  PUT(notice37,"setTitle:",string37("Starting GLCheck"));
  noticeLabel37=ONE(Obj,class37("NSTextField"),"wrappingLabelWithString:",Obj,string37(message));
  ONE(void,noticeLabel37,"setFrame:",Box37,label);
  PUT(OBJ(notice37,"contentView"),"addSubview:",noticeLabel37);
  DO(notice37,"center");PUT(notice37,"makeKeyAndOrderFront:",0);
 }
 PUT(noticeLabel37,"setStringValue:",string37(message));
 DO(notice37,"displayIfNeeded");
}
static int e_openingEvents37(void){
#ifdef DELAY_TEST
 if(notice37 && SEND(signed char,notice37,"isVisible") && cancelTest && e_displayElapsed37()>=1400){
  trace37("closing-panel");
  PUT(notice37,"performClose:",0);
  cancelTest=0;
 }
#endif
 Obj pool=NEW37("NSAutoreleasePool");
 int cancel=0;
 for(int i=0;i<32;i++){
  Obj ev=((Obj(*)(Obj,Obj,unsigned long,Obj,Obj,signed char))dispatch37)(
   app37,sel37("nextEventMatchingMask:untilDate:inMode:dequeue:"),~0UL,OBJ(class37("NSDate"),"distantPast"),mode37,1);
  if(!ev)break;
  long kind=SEND(long,ev,"type");
  if(kind==10){
   unsigned key=SEND(unsigned short,ev,"keyCode");
   if((key==12||key==13)&&(SEND(unsigned long,ev,"modifierFlags")&(1UL<<20))){cancel=1;break;}
  }
  PUT(app37,"sendEvent:",ev);
 }
 DO(app37,"updateWindows");
 if(notice37&&!SEND(signed char,notice37,"isVisible")&&!SEND(signed char,app37,"isHidden"))cancel=1;
 DO(pool,"drain");
 return cancel;
}
static int e_requestFormat37(void){
 mode37=string37("kCFRunLoopDefaultMode");
 displayGL37=dlopen("/System/Library/Frameworks/OpenGL.framework/OpenGL",RTLD_NOW|RTLD_LOCAL);
 if(!displayGL37)return 112;
 displayRequest37.choose=dlsym(displayGL37,"CGLChoosePixelFormat");
 displayRequest37.release=dlsym(displayGL37,"CGLReleasePixelFormat");
 if(!displayRequest37.choose||!displayRequest37.release)return 113;
 displayStart37=ns37();
 traceOpen37();
 if(!watchQuit37())return 128;
 pthread_t thread;
 if(pthread_create(&thread,0,selectFormat37,&displayRequest37)!=0)return 127;
 pthread_detach(thread);
 return 0;
}
static int e_formatState37(void){return atomic_load(&displayRequest37.state);}
static void e_cancelFormat37(void){abandonFormat37(&displayRequest37);}
static Obj wrapFormat37(void){
 trace37("format");
 Format37 chosen=takeFormat37(&displayRequest37);
 if(!chosen)return 0;
 Obj cls=class37("NSOpenGLPixelFormat");
 Obj selector=sel37("initWithCGLPixelFormatObj:");
 Obj fmt=0;
 if(ONE(signed char,cls,"instancesRespondToSelector:",Obj,selector)){
  fmt=((Obj(*)(Obj,Obj,Format37))dispatch37)(OBJ(cls,"alloc"),selector,chosen);
 }
 displayRequest37.release(chosen);
 return fmt;
}

static int e_prepareDisplay37(void){
 app37=OBJ(class37("NSApplication"),"sharedApplication");
 if(!app37)return 108;
 ONE(signed char,app37,"setActivationPolicy:",long,e_isTest?1:0);
 DO(app37,"finishLaunching");
 Box37 b={{0,0},{960,540}};
 window37=((Obj(*)(Obj,Obj,Box37,unsigned long,unsigned long,signed char))dispatch37)(OBJ(class37("NSWindow"),"alloc"),sel37("initWithContentRect:styleMask:backing:defer:"),b,15,2,0);
 if(!window37)return 109;
 BOOL37(window37,"setReleasedWhenClosed:",0);BOOL37(window37,"setAcceptsMouseMovedEvents:",1);
 PUT(window37,"setTitle:",string37("GLCheck"));
 view37=OBJ(window37,"contentView");DO(window37,"center");
 return 0;
}
static int e_finishDisplay37(void){
 Obj fmt=wrapFormat37();
 if(!fmt)return 110;
 ctx37=((Obj(*)(Obj,Obj,Obj,Obj))dispatch37)(OBJ(class37("NSOpenGLContext"),"alloc"),sel37("initWithFormat:shareContext:"),fmt,0);
 DO(fmt,"release");if(!ctx37)return 111;
 PUT(ctx37,"setView:",view37);DO(ctx37,"makeCurrentContext");DO(ctx37,"update");
 void *gl37=displayGL37;
 if(!gl37)return 112;
#define BIND37(name) if(!(e_##name=dlsym(gl37,#name)))return 113
 BIND37(glBindFramebuffer);
 BIND37(glClear);
 BIND37(glUseProgram);
 BIND37(glGetUniformLocation);
 BIND37(glUniform1i);
 BIND37(glUniform4i);
 BIND37(glGetError);
 BIND37(glEnable);
 BIND37(glDepthMask);
 BIND37(glDrawArrays);
 BIND37(glDisable);
 BIND37(glBindVertexArray);
 BIND37(glVertexAttribPointer);
 BIND37(glDrawArraysInstanced);
 BIND37(glActiveTexture);
 BIND37(glBindTexture);
 BIND37(glTexImage2D);
 BIND37(glGenerateMipmap);
 BIND37(glTexParameteri);
 BIND37(glBindBuffer);
 BIND37(glBufferData);
 BIND37(glViewport);
 BIND37(glFinish);
 BIND37(glReadPixels);
 BIND37(glCreateShader);
 BIND37(glShaderSource);
 BIND37(glCompileShader);
 BIND37(glGetShaderiv);
 BIND37(glGetShaderInfoLog);
 BIND37(glCreateProgram);
 BIND37(glAttachShader);
 BIND37(glLinkProgram);
 BIND37(glGetProgramiv);
 BIND37(glGetProgramInfoLog);
 BIND37(glDeleteShader);
 BIND37(glFramebufferTexture2D);
 BIND37(glCheckFramebufferStatus);
 BIND37(glGenTextures);
 BIND37(glGenBuffers);
 BIND37(glGenFramebuffers);
 BIND37(glDrawBuffer);
 BIND37(glReadBuffer);
 BIND37(glGenVertexArrays);
 BIND37(glEnableVertexAttribArray);
 BIND37(glVertexAttribDivisor);
 BIND37(glBlendFunc);
 BIND37(glGetIntegerv);
#undef BIND37
 int major=0,minor=0,mask=0,limit=0;
 e_glGetIntegerv(33307,&major);e_glGetIntegerv(33308,&minor);
 e_glGetIntegerv(37158,&mask);e_glGetIntegerv(3379,&limit);
 if(major<4||(major==4&&minor<1)||!(mask&1)||limit<8192||e_glGetError())return 114;
 trace37("context");
 e_surface=window37;e_context=ctx37;
 void *cg=dlopen("/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics",RTLD_NOW|RTLD_LOCAL);
 if(!cg||!(associate37=dlsym(cg,"CGAssociateMouseAndMouseCursorPosition")))return 115;
 mode37=string37("kCFRunLoopDefaultMode");
 return 0;
}
static void e_ShowWindow(Obj p,int mode){
 PUT(window37,"makeKeyAndOrderFront:",0);BOOL37(app37,"activateIgnoringOtherApps:",1);shown37=1;trace37("visible");
}
static void e_ReleaseCapture(void){
 if(captured37){associate37(1);DO(class37("NSCursor"),"unhide");captured37=0;}
}
static void e_endHost37(void){
 if(!dispatch37)return;
 unwatchQuit37();dismissNotice37();drainDisplay37();
 if(window37){DO(window37,"close");release37(&window37);}
 if(pool37)DO(pool37,"drain");
}

