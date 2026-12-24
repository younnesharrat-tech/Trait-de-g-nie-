// Corps humain habillé, en fonctions de distance (mètres, y haut, z devant, x gauche)
#include <math.h>
typedef struct{double x,y,z;}V;
static inline V v(double x,double y,double z){V a={x,y,z};return a;}
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline double len(V a){return sqrt(dot(a,a));}
static inline double cl(double x,double a,double b){return x<a?a:x>b?b:x;}
static inline double mx(double a,double b){return a>b?a:b;}
static inline double mn(double a,double b){return a<b?a:b;}
static inline double mix(double a,double b,double t){return a+(b-a)*t;}
static inline double ss(double a,double b,double x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline double smin(double a,double b,double k){double h=mx(k-fabs(a-b),0)/k;return mn(a,b)-h*h*k*.25;}
static inline double smax(double a,double b,double k){return -smin(-a,-b,k);}
static double ell(V p,V c,V r){p=sub(p,c);V a=v(p.x/r.x,p.y/r.y,p.z/r.z),b=v(a.x/r.x,a.y/r.y,a.z/r.z);double k0=len(a),k1=len(b);return k1<1e-9?-mn(r.x,mn(r.y,r.z)):k0*(k0-1)/k1;}
static double cone(V p,V a,V b,double r1,double r2){V ba=sub(b,a),pa=sub(p,a);double t=cl(dot(pa,ba)/dot(ba,ba),0,1);V q=v(pa.x-ba.x*t,pa.y-ba.y*t,pa.z-ba.z*t);return len(q)-mix(r1,r2,t);}
static double torus(V p,V c,double R,double sz,double r,double tilt){p=sub(p,c);p.y-=p.z*tilt;double q=sqrt(p.x*p.x+p.z*p.z/(sz*sz))-R;return sqrt(q*q+p.y*p.y)-r;}
static const double SX=.170,SY=1.418,SZ=-.012,AX=.6428,AY=-.766;

static double bodyp(V p,int w){
  double sgn=p.x<0?-1:1;V o=p;p.x=fabs(p.x);
  // torse
  double chest=ell(p,v(0,1.30,-.004),v(.176,.205,.115));
  double belly=ell(p,v(0,1.09,.002),v(.150,.21,.102));
  double t=smin(chest,belly,.08);
  t=smin(t,cone(p,v(0,1.385,-.012),v(SX,SY,SZ),.086,.057),.05);
  t=smin(t,cone(p,v(.02,1.468,-.03),v(.118,1.434,-.022),.042,.034),.045);
  t=smin(t,ell(p,v(.078,1.338,.066),v(.088,.068,.046)),.035);
  t=smin(t,ell(p,v(0,1.33,.058),v(.07,.06,.046)),.05);
  t=smin(t,ell(p,v(.105,1.27,-.05),v(.078,.15,.062)),.05);
  t+=ell(p,v(0,1.27,-.125),v(.02,.2,.03))<0?.0:0;
  double shirt=t-.011;
  // bas du maillot, un peu ample
  double u=cl((1.14-p.y)/.30,0,1),rx=mix(.160,.203,u),rz=mix(.112,.143,u);
  double an=atan2(p.z,o.x),wave=(.0045*sin(an*7+1.3)+.003*sin(an*13+.4))*u*u;
  double sk=ell(v(p.x,0,p.z),v(0,0,0),v(rx+wave,1,rz+wave));sk=smax(sk,p.y-1.16,.12);
  shirt=smin(shirt,sk,.06);
  // manche
  double ta=(p.x-SX)*AX+(p.y-SY)*AY;V ax0=v(SX,SY,SZ),e=v(SX+.285*AX,SY+.285*AY,SZ);
  double qx=(p.x-SX)-ta*AX,qy=(p.y-SY)-ta*AY,qz=p.z-SZ,ar=sqrt(qx*qx+qy*qy+qz*qz*.92);
  double an2=atan2(qz,qx*.766+qy*.643);
  double sl=ar-(mix(.0615,.0715,cl(ta/.178,0,1))+(.0025*sin(an2*5+sgn)+.0015*sin(an2*9))*cl(ta/.178,0,1));sl=mx(smax(sl,.012-ta,.06),ta-.178);
  shirt=smin(shirt,sl,.045);
  // plis du tissu
  double f=sin((o.x*sgn*22)+(p.y*46)+3*sin(p.y*14+o.x*6))*ss(.95,1.05,p.y)*(1-ss(1.16,1.27,p.y));
  shirt+=f*.0022; shirt+=sin(ta*95+an2*2.2)*.0014*ss(.03,.09,ta)*(p.x>.2);
  shirt=mx(shirt,.846-p.y);
  shirt=mx(shirt,mn(ta-.178,p.x-.205));
  double col=torus(p,v(0,1.478,-.014),.066,.95,.0095,.28);
  shirt=smin(shirt,col,.006);
  // short
  double sh=smin(ell(p,v(0,.945,-.002),v(.162,.13,.112)),ell(p,v(.07,.895,-.052),v(.085,.09,.074)),.05)-.006;
  double tl=cl((.97-p.y)/.36,0,1),cx=mix(.082,.121,tl),cz=mix(-.004,.004,tl);
  double lx=p.x-cx,lz=p.z-cz,la=atan2(lz,lx),rr=mix(.082,.1065,tl)+(.004*sin(la*6+sgn*1.2)+.0025*sin(la*11))*tl;
  double leg=mx(sqrt(lx*lx+lz*lz*.86)-rr,p.y-.99);
  sh=smin(sh,leg,.035);
  sh+=.0018*sin(p.y*70+lx*30+lz*18)*ss(.62,.74,p.y)*(1-ss(.86,.93,p.y));
  sh=mx(sh,(.612+.10*(p.x-.12))-p.y);
  // jambes
  V H=v(.092,.93,0),K=v(.122,.506,.004),A=v(.125,.088,-.012);
  double L=cone(p,H,K,.082,.054);
  L=smin(L,ell(p,v(.112,.69,.026),v(.062,.16,.056)),.03);
  L=smin(L,ell(p,v(.106,.70,-.03),v(.055,.15,.05)),.03);
  L=smin(L,ell(p,v(.098,.565,.03),v(.026,.045,.028)),.02);
  L=smin(L,ell(p,v(.122,.507,.026),v(.036,.042,.034)),.022);
  double S=cone(p,v(.122,.485,.002),A,.049,.033);
  S=smin(S,ell(p,v(.130,.365,-.032),v(.040,.105,.042)),.025);
  S=smin(S,ell(p,v(.106,.355,-.030),v(.034,.10,.040)),.025);
  S=smin(S,ell(p,v(.121,.30,.021),v(.030,.115,.024)),.02);
  double sock=mx(S-.0045,p.y-.452);
  sock=smin(sock,torus(p,v(.122,.446,.0),.0505,1,.0065,0),.008);
  L=smin(L,S,.02);L=mn(L,sock);
  // chaussure
  double ft=ell(p,v(.124,.052,-.042),v(.036,.050,.046));
  ft=smin(ft,cone(p,v(.124,.072,-.018),v(.129,.036,.098),.040,.033),.02);
  ft=smin(ft,ell(p,v(.133,.031,.128),v(.041,.027,.062)),.022);
  ft=smin(ft,torus(p,v(.1245,.098,-.014),.0375,1.08,.0065,-.12),.012);
  double sole=mx(ell(v(p.x,0,p.z),v(.130,0,.045),v(.0435+.004*sin((p.z+.05)*18),1,.148)),fabs(p.y-.014)-.007)-.002;
  ft=smin(ft,sole,.006);ft=mx(ft,.006-p.y);
  L=mn(L,ft);
  // bras nu
  double T=cl(ta/.54,0,1.02),hand=0;(void)hand;
  double r;if(ta<.285){double q=cl(ta/.285,0,1);r=.046+.0075*sin(q*M_PI)-.004*q;}else{double q=cl((ta-.285)/.255,0,1);r=mix(.0415,.0255,ss(.12,1,q))+.0055*exp(-pow((q-.2)/.16,2));}
  double fl=ta>.285?cl((ta-.285)/.255,0,1):0;
  double arm=sqrt(pow((qx*.766+qy*.643)*mix(1,1.22,fl),2)+pow(qz-.004*sin(cl(ta/.285,0,1)*M_PI),2)*mix(1,.86,fl))-r;arm=mx(arm,mx(ta-.553,.06-ta));
  return w==1?shirt:w==2?sh:w==3?mn(L,arm):mn(mn(shirt,sh),mn(L,arm));
}
static double body(V p){return bodyp(p,0);}
static double handS(V p){ // main gauche dans le repère du poignet
  p.x=fabs(p.x);double ta=(p.x-SX)*AX+(p.y-SY)*AY-.54,n=(p.x-SX)*.766+(p.y-SY)*.643,z=p.z-SZ;// ta: vers les doigts, n: dos de la main
  V q=v(ta,n,z);
  double d=ell(q,v(.045,.001,0),v(.056,.0155,.040));
  d=smin(d,cone(q,v(-.012,0,0),v(.02,0,0),.0245,.021),.02);
  double fz[4]={.029,.0100,-.0095,-.0275},fl[4]={.068,.076,.071,.055};
  for(int i=0;i<4;i++){V a=v(.080-(i==3?.008:0),-.001,fz[i]),b=v(a.x+fl[i]*.5,-.008,fz[i]*1.05),c=v(a.x+fl[i]*.92,-.027,fz[i]*1.0);double r=i==3?.0076:.0088;double f=mn(cone(q,a,b,r*1.06,r),cone(q,b,c,r,r*.86));d=smin(d,f,.007);}
  double th=mn(cone(q,v(.018,-.006,.026),v(.050,-.016,.050),.0125,.0105),cone(q,v(.050,-.016,.050),v(.078,-.022,.055),.0102,.0085));
  return smin(d,th,.012);
}
static double skull(V p){return smin(ell(p,v(0,1.706,-.020),v(.0755,.092,.0955)),ell(p,v(0,1.716,.018),v(.066,.062,.063)),.03);}
static double head(V p,int lids){
  p.x=fabs(p.x);double d=skull(p);
  d=smin(d,ell(p,v(0,1.655,.022),v(.0575,.072,.058)),.03);
  d=smin(d,ell(p,v(0,1.612,.022),v(.046,.040,.050)),.022);
  d=smin(d,cone(p,v(.052,1.632,-.008),v(.017,1.5845,.058),.0135,.0135),.02);
  d=smin(d,ell(p,v(0,1.584,.066),v(.020,.0135,.0135)),.012);
  d=smin(d,ell(p,v(.044,1.664,.043),v(.021,.017,.021)),.018);
  d=smin(d,ell(p,v(.029,1.634,.040),v(.030,.034,.031)),.022);
  // cou
  double nk=cone(p,v(0,1.61,-.030),v(0,1.44,-.022),.0465,.0535);
  nk=smin(nk,cone(p,v(.045,1.625,-.028),v(.014,1.470,.024),.0105,.0085),.02);
  nk=smin(nk,ell(p,v(0,1.547,.028),v(.007,.012,.0055)),.014);
  d=smin(d,nk,.018);
  // arcade, orbite
  d=smin(d,cone(p,v(.010,1.7005,.0765),v(.050,1.7015,.053),.0092,.0085),.014);
  d=smax(d,-ell(p,v(.0315,1.683,.083),v(.0195,.0108,.0150)),.013);
  // nez
  d=smin(d,cone(p,v(0,1.6945,.0765),v(0,1.6540,.0985),.0070,.0092),.013);
  d=smin(d,ell(p,v(0,1.6510,.0975),v(.0102,.0085,.0095)),.008);
  d=smin(d,ell(p,v(.0120,1.6485,.0870),v(.0078,.0072,.0105)),.007);
  d=smax(d,-ell(p,v(.0066,1.6425,.0930),v(.0036,.0040,.0058)),.003);
  // bouche
  double ml=1.6188-.0016*cos(p.x*150)*(p.x<.012)+p.x*.03;
  d=smin(d,ell(p,v(0,1.6175,.0655),v(.031,.023,.0205)),.016);
  d=smin(d,ell(p,v(.0070,1.6226,.0822),v(.0165,.0044,.0060)),.005);
  d=smin(d,ell(p,v(0,1.6120,.0808),v(.0185,.0060,.0070)),.006);
  d=smax(d,-ell(p,v(0,ml,.0900),v(.0240,.0012,.0110)),.002);
  d=smax(d,-ell(p,v(0,1.6000,.0820),v(.015,.0035,.0060)),.008);
  // oreilles
  V e=sub(p,v(.0742,1.6790,-.013));double c=cos(.32),s=sin(.32);V eo=v(e.x*c+e.z*s,e.y,-e.x*s+e.z*c);eo.z-=eo.y*.18;
  double ear=ell(eo,v(.002,0,0),v(.0066,.0252,.0158));ear=smax(ear,-ell(eo,v(.0085,.004,.002),v(.0056,.0170,.0092)),.004);ear=smin(ear,ell(eo,v(.002,-.002,.0125),v(.0035,.0055,.0045)),.004);
  d=smin(d,ear,.007);
  if(lids){V q=sub(p,v(.0315,1.6830,.0615));double R=len(q),sh=fabs(R-.0160)-.0014;double up=q.y-(.0052-.55*q.x*q.x*60*.04-.0018),lo=q.y+(.0050-.35*q.x*q.x*60*.04);double open=mx(-(mn(-up,lo)),0);(void)open;
    double lid=mx(sh,-(q.z-.0));double hole=mx(up,-lo);// ouverture : up<0 && lo>0
    lid=smax(lid,-hole,.0012);d=smin(d,lid,.0035);}
  return d;
}
static double hl(V p){double th=atan2(p.z-.0,fabs(p.x))*57.2958;// ligne d'implantation
  double Y;if(th>62)Y=mix(1.7445,1.7535,(th-62)/28);else if(th>38)Y=mix(1.722,1.7445,(th-38)/24);else if(th>10)Y=mix(1.672,1.722,ss(6,40,th));else if(th>-12)Y=mix(1.688,1.672,ss(-12,10,th));else if(th>-40)Y=mix(1.632,1.688,ss(-40,-12,th));else Y=mix(1.598,1.632,ss(-90,-40,th));return p.y-Y;}
static double hsh(int i,int k){double s=sin(i*127.1+k*311.7)*43758.5453;return s-floor(s);}
static double hair(V p,int m){
  double S=skull(p),h=hl(p),y=p.y,ax=fabs(p.x);double d;
  if(m==1){double th=-.004+.0200*ss(1.676,1.750,y);V q=v(p.x+.0035*sin(y*88+p.z*41),y+.0035*sin(p.z*92+p.x*37),p.z+.0035*sin(p.x*85+y*45));double b=sin(q.x*268+1)*sin(q.y*262)*sin(q.z*258+.5);th+=.0056*b*ss(1.728,1.748,y)+.0010*sin(p.x*190+p.z*70)*sin(p.z*160-p.x*50);d=smax(S-th,-(h-.004),.006);return d;}
  if(m==2){double th=(.0085+.004*ss(1.72,1.78,y))*(.2+.8*ss(0,.026,h))+.0012*sin(p.x*170+p.z*90)*sin(p.z*210);return smax(S-th,-h,.007);}
  if(m==3){V q=v(p.x+.0060*sin(y*63+p.z*31),y+.0060*sin(p.z*58+p.x*29),p.z+.0060*sin(p.x*61+y*33));double b=sin(q.x*182+1)*sin(q.y*186)*sin(q.z*176+.5);b=b*(1.25-.35*fabs(b));double th=(.0115+.020*ss(1.70,1.775,y))*(.35+.65*ss(0,.03,h))+.0078*b;return smax(S-th,-(h-.001),.008);}
  if(m==4){double b=sin(p.x*120+1)*sin(y*125)*sin(p.z*118+.5);double a=ell(p,v(0,1.742,-.022),v(.128,.122,.128))-.003*b;return smax(a,-(h+.001),.016);}
  if(m==5){double part=ss(-.045,-.02,p.x);double th=(.0095+(.017*ss(1.715,1.775,y))*mix(.45,1,part))*(.3+.7*ss(0,.024,h))+.0016*sin((p.x*.9+p.z*.35)*230);double c=S-th;
    double q=cone(p,v(-.030,1.782,.060),v(.045,1.795,.040),.0135,.0195)+.0014*sin((p.x*.3+p.z+y)*240);c=smin(c,q,.018);c=smin(c,ell(p,v(.022,1.800,.008),v(.050,.020,.055)),.02);return smax(c,-(h-.001),.007);}
  if(m==6){double w=.0215+.004*ss(1.70,1.79,y);double b=.004*sin(p.z*150+y*150);double ht=.012+.026*ss(-.12,.0,p.z)*(1-.45*ss(.03,.085,p.z));b=.0016*sin(p.z*210+y*170);double c=smax(S-ht-b,ax-w,.012);return smax(c,-(h-.002),.008);}
  if(m==7||m==10){ // tresses
    double rid=fabs(sin(p.x*105));double c=smax(S-(m==10?.0045+.0048*rid:.009+.003*rid),-h,.006);int n=m==10?11:34;
    for(int i=0;i<n;i++){double a,yy,l;if(m==10){double k=(i-5)/5.;a=-90+k*52;yy=1.640+.02*fabs(k);l=.085;}else{a=(i%2?1:-1)*(-90+(i/2)*7.6)+(i%2?0:180);if(i%2==0)a=-180+(90-(i/2)*7.6)-0;a=(i%2)?(-90+(i/2)*7.8):(-90-(i/2)*7.8);yy=1.735-.030*(i%3)+.012;l=.105+.03*hsh(i,1);if((i/2)>12)l*=.75;}
      double ra=a*M_PI/180,dx=cos(ra),dz=sin(ra);V a0=v(dx*.070,yy,-.018+dz*.086),a1=v(dx*(.092),yy-.035,-.018+dz*.104),a2=v(dx*(.088+.01*hsh(i,2)),yy-.035-l,-.020+dz*(.100));double r=m==10?.0058:.0074;double f=mn(cone(p,a0,a1,r,r),cone(p,a1,a2,r,r*.8))+.0009*sin(y*330);c=smin(c,f,.004);}
    return c;}
  if(m==8){double th=.0085*(.25+.75*ss(0,.022,h))+.0012*sin(atan2(p.x,y-1.70)*46);double c=smax(S-th,-h,.006);double bn=ell(p,v(0,1.772,-.112),v(.036,.034,.032))+.0018*sin(atan2(p.x,y-1.772)*9+p.z*160);c=smin(c,bn,.010);return c;}
  if(m==9){double st=.0014*sin(atan2(p.x,p.z)*44);double c=smax(S-.0145*(.3+.7*ss(0,.028,h))-st,-h,.008);double sh=ell(p,v(0,1.665,-.026),v(.098,.150,.108))-st;double in=ell(p,v(0,1.665,-.022),v(.079,.16,.090));sh=smax(sh,-in,.004);sh=mx(sh,p.z-.022-.25*(y-1.66));sh=mx(sh,1.560+.01*sin(p.x*90)-y);sh=mx(sh,y-1.76);return smin(c,sh,.012);}
  if(m==20){ // barbe pleine
    double H=head(p,0);double z=p.z,b;b=smax(-(1.655-.0-y),-(z-(-.004)),.004);double low=1.571+mx(0,.062-z)*.62-y;double side=y-(1.648+.45*(ax-.03)*(ax>.03));
    double reg=smax(smax(side,low-(-.004)-.0,.004),-(z+.006),.004);double lip=ell(p,v(0,1.6170,.088),v(.0245,.0098,.030));reg=smax(reg,-lip,.003);double mo=ell(p,v(0,1.640,.09),v(.0115,.009,.02));reg=smax(reg,-ell(p,v(0,1.655,.10),v(.022,.0165,.03)),.004);(void)mo;(void)b;
    double th=.0052+.004*ss(1.60,1.575,y)+.0011*sin(p.x*260)*sin(y*240+p.z*120);return smax(H-th,reg,.005);}
  if(m==30){double th=.0022+.0046*ss(.002,.030,h)+.0030*ss(1.735,1.780,y);return smax(S-th,-(h-.002),.004);} // calotte fine sous les mèches
  if(m==21){double c=S-.0150;double y0=1.7440-(p.z<0?-p.z*.28:0)-(p.z>0?0:0);c=smax(c,fabs(y-y0)-.0125,.004);return c;}
  return 1;
}
void eval(int mode,const double*P,long n,double*o){
  #pragma omp parallel for schedule(static,4096)
  for(long i=0;i<n;i++){V p=v(P[i*3],P[i*3+1],P[i*3+2]);o[i]=mode==0?body(p):mode==1?head(p,1):mode==2?handS(p):mode>=10&&mode<=12?bodyp(p,mode-9):mode==3?mn(body(p),head(p,0)):hair(p,mode-100);}
}
void grid(int mode,double x0,double y0,double z0,double h,int nx,int ny,int nz,float*o){
  #pragma omp parallel for schedule(dynamic,2)
  for(int i=0;i<nx;i++)for(int j=0;j<ny;j++)for(int k=0;k<nz;k++){V p=v(x0+i*h,y0+j*h,z0+k*h);o[(long)(i*(long)ny+j)*nz+k]=(float)(mode==0?body(p):mode==1?head(p,1):mode==2?handS(p):mode>=10&&mode<=12?bodyp(p,mode-9):hair(p,mode-100));}
}
static double sc(int mode,V p){double d=1;if(mode&1)d=mn(d,mn(body(p),handS(p)));if(mode&2)d=mn(d,head(p,1));int h=mode>>4;if(h)d=mn(d,hair(p,h));if(mode&2){V q=v(fabs(p.x)-.0315,p.y-1.683,p.z-.0615);d=mn(d,len(q)-.0150);}return d;}
void preview(int mode,double cx,double cy,double cz,double yaw,double w,int W,int H,unsigned char*im){
  double c=cos(yaw),s=sin(yaw),px=w/W;
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){double a=(i-W*.5)*px,b=(H*.5-j)*px;V o=v(cx+a*c+1.0*s,cy+b,cz-a*s+1.0*c),d=v(-s,0,-c);double t=.0;int hit=0;V p=o;
    for(int k=0;k<220&&t<2;k++){p=v(o.x+d.x*t,o.y,o.z+d.z*t);double q=sc(mode,p);if(q<.0004){hit=1;break;}t+=mx(q*.6,.0004);}
    double g=.85;if(hit){double e=.0006;V n=v(sc(mode,v(p.x+e,p.y,p.z))-sc(mode,v(p.x-e,p.y,p.z)),sc(mode,v(p.x,p.y+e,p.z))-sc(mode,v(p.x,p.y-e,p.z)),sc(mode,v(p.x,p.y,p.z+e))-sc(mode,v(p.x,p.y,p.z-e)));double l=len(n)+1e-12;n=v(n.x/l,n.y/l,n.z/l);V L=v(-.45*c+.55*s,.62,.45*s+.55*c);double k=mx(0,dot(n,L)/len(L));double ao=cl(sc(mode,v(p.x+n.x*.03,p.y+n.y*.03,p.z+n.z*.03))/.03,0,1);g=.12+.72*k*(.5+.5*ao)+.12*ao;}
    im[j*W+i]=(unsigned char)(255*cl(g,0,1));}
}
