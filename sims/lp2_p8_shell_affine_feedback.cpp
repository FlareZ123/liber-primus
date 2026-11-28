#include <algorithm>
#include <array>
#include <cassert>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <map>
#include <random>
#include <string>
#include <vector>
using namespace std;
using W=vector<int>; using Row=array<int,7>; using Key=array<int,10>;
struct Sys{array<Row,12> a{};int n=0;};
struct Cand{Sys s;array<int,5> a{},b{},nul{};};
struct Rec{int id;W c;};
int mod(int n){n%=29;return n<0?n+29:n;}
int inv[29];
bool invertible(const Sys& s){return s.n<5||mod(s.a[0][5]*s.a[1][6]-s.a[1][5]*s.a[0][6])!=0;}
bool reduce(Sys& s){int r=0;for(int j=0;j<5&&r<s.n;j++){int i=r;while(i<s.n&&!s.a[i][j])i++;if(i==s.n)continue;swap(s.a[i],s.a[r]);int k=inv[s.a[r][j]];for(int t=j;t<7;t++)s.a[r][t]=mod(s.a[r][t]*k);for(i=0;i<s.n;i++)if(i!=r&&s.a[i][j]){k=s.a[i][j];for(int t=j;t<7;t++)s.a[i][t]=mod(s.a[i][t]-k*s.a[r][t]);}r++;}for(int i=r;i<s.n;i++)if(s.a[i][5]||s.a[i][6])return false;s.n=r;return invertible(s);}
Sys steps(const W&p,const W&c,bool priorP){Sys s;int n=p.size(),l=(n-1)/2,r=n/2;for(l--,r++;l>=0;l--,r++){const W& x=priorP?p:c;s.a[s.n++]={p[l],p[r],x[l+1],x[r-1],1,c[l],c[r]};}return s;}
Cand prepare(Sys s){Cand c;c.s=s;if(s.n!=4)return c;bool used[5]={};for(int i=0;i<4;i++){int p=0;while(!s.a[i][p])p++;used[p]=true;}int free=0;while(used[free])free++;c.nul[free]=1;for(int i=0;i<4;i++){int p=0;while(!s.a[i][p])p++;c.a[p]=s.a[i][5];c.b[p]=s.a[i][6];c.nul[p]=mod(-s.a[i][free]);}return c;}
Key keyOf(const Sys&s){Key k{};assert(s.n==5);for(int i=0;i<5;i++){k[2*i]=s.a[i][5];k[2*i+1]=s.a[i][6];}return k;}
bool check(const Key&k,const Sys&s){for(int i=0;i<s.n;i++){const Row&r=s.a[i];int u=0,v=0;for(int j=0;j<5;j++){u+=r[j]*k[2*j];v+=r[j]*k[2*j+1];}if(mod(u)!=r[5]||mod(v)!=r[6])return false;}return true;}
// Return 0=incompatible; 1=consistent relaxed rank<5; 2=unique invertible full key.
int intersect(const Cand&A,const Cand&B,Key&k){if(A.s.n==5){k=keyOf(A.s);return check(k,B.s)?2:0;}if(B.s.n==5)return intersect(B,A,k);if(A.s.n!=4&&B.s.n==4)return intersect(B,A,k);if(A.s.n!=4){Sys z=A.s;for(int i=0;i<B.s.n;i++)z.a[z.n++]=B.s.a[i];if(!reduce(z))return 0;if(z.n<5)return 1;k=keyOf(z);return 2;}int t=-1,u=-1;for(int i=0;i<B.s.n;i++){const Row&r=B.s.a[i];int d=0,e=0,g=0;for(int j=0;j<5;j++){d+=r[j]*A.nul[j];e+=r[j]*A.a[j];g+=r[j]*A.b[j];}d=mod(d);e=mod(r[5]-e);g=mod(r[6]-g);if(!d){if(e||g)return 0;}else if(t<0){t=mod(e*inv[d]);u=mod(g*inv[d]);}else if(mod(d*t)!=e||mod(d*u)!=g)return 0;}if(t<0)return 1;for(int i=0;i<5;i++){k[2*i]=mod(A.a[i]+t*A.nul[i]);k[2*i+1]=mod(A.b[i]+u*A.nul[i]);}return mod(k[0]*k[3]-k[1]*k[2])?2:0;}
W encrypt(const W&p,bool priorP,const Key&k,mt19937& rng){W c(p.size());int l=(p.size()-1)/2,r=p.size()/2;c[l]=rng()%29;if(l!=r)c[r]=rng()%29;for(l--,r++;l>=0;l--,r++){const W&x=priorP?p:c;array<int,5> a{p[l],p[r],x[l+1],x[r-1],1};int u=0,v=0;for(int j=0;j<5;j++){u+=a[j]*k[2*j];v+=a[j]*k[2*j+1];}c[l]=mod(u);c[r]=mod(v);}return c;}
vector<vector<W>> lex(30);
vector<Cand> domain(const Rec&r,bool priorP){vector<Cand>d;for(const W&p:lex[r.c.size()]){Sys s=steps(p,r.c,priorP);if(reduce(s))d.push_back(prepare(s));}return d;}
void audit(const vector<Rec>&rec,bool priorP,const Key* truth){int n=rec.size();vector<vector<Cand>>D;vector<unsigned>adj(n);map<Key,unsigned>keys;int edges=0,partialEdges=0;cout<<"mode="<<(priorP?"centerP":"centerC")<<" "<<(truth?"plant":"original")<<"\n";for(auto&r:rec){D.push_back(domain(r,priorP));array<int,6>h{};for(auto&c:D.back())h[c.s.n]++;cout<<"group "<<r.id<<" length="<<r.c.size()<<" domain="<<D.back().size()<<" ranks";for(int j=0;j<=5;j++)if(h[j])cout<<" "<<j<<":"<<h[j];cout<<"\n";}
 for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){uint64_t full=0,part=0;for(auto&a:D[i])for(auto&b:D[j]){Key k;int q=intersect(a,b,k);if(q==1)part++;else if(q==2){full++;keys[k]|=(1u<<i)|(1u<<j);}}if(full||part){edges++;adj[i]|=1u<<j;adj[j]|=1u<<i;}if(part)partialEdges++;cout<<"pair "<<rec[i].id<<","<<rec[j].id<<" full="<<full<<" partial="<<part<<"\n";}
 int maxClique=0;unsigned bestMask=0;for(unsigned m=1;m<(1u<<n);m++){int pop=0;for(unsigned z=m;z;z&=z-1)pop++;if(pop<=maxClique)continue;bool ok=true;for(int i=0;i<n;i++)if(m>>i&1u){if(D[i].empty()||((m^(1u<<i))&~adj[i])){ok=false;break;}}if(ok){maxClique=pop;bestMask=m;}}
 cout<<"edges="<<edges<<" partialEdges="<<partialEdges<<" maxClique="<<maxClique<<" clique=";for(int i=0;i<n;i++)if(bestMask>>i&1u)cout<<rec[i].id<<",";cout<<" fullKeys="<<keys.size()<<"\n";
 int maxSupport=0,solutions=0;Key best{};for(auto&[k,mask]:keys){int support=0;for(int i=0;i<n;i++){if(mask>>i&1u){support++;continue;}for(auto&c:D[i])if(check(k,c.s)){support++;break;}}if(support>maxSupport){maxSupport=support;solutions=1;best=k;}else if(support==maxSupport)solutions++;}cout<<"bestFullSupport="<<maxSupport<<" ties="<<solutions<<" key=";for(int x:best)cout<<x<<",";cout<<"\n";
 if(truth){assert(maxClique==n&&maxSupport==n&&solutions==1&&best==*truth);cout<<"unique planted key exact\n";}
}
int main(int argc,char**argv){for(int a=1;a<29;a++)for(int b=1;b<29;b++)if(a*b%29==1)inv[a]=b;ifstream f(argc>1?argv[1]:"p8data.txt");if(!f){cerr<<"missing input\n";return 1;}int n;f>>n;vector<Rec> all;for(int i=0;i<n;i++){Rec r;int l;f>>r.id>>l;r.c.resize(l);for(int&x:r.c)f>>x;all.push_back(r);}f>>n;for(int i=0;i<n;i++){int l;f>>l;W w(l);for(int&x:w)f>>x;lex[l].push_back(w);}vector<Rec> anchors;for(auto&r:all)if(r.c.size()>=9)anchors.push_back(r);assert(all.size()==49&&anchors.size()==6);Key key={3,7,4,2,9,16,21,10,8,19};mt19937 rng(3301);for(bool p:{true,false}){audit(anchors,p,nullptr);vector<Rec> plant;for(auto&r:anchors){auto&v=lex[r.c.size()];W w=v[rng()%v.size()];plant.push_back({r.id,encrypt(w,p,key,rng)});}audit(plant,p,&key);}}
