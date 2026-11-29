#include <algorithm>
#include <array>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
constexpr int Q=13,A=29,FULL=(1<<Q)-1;
constexpr double NEG=-1e100;
using Key=array<int,Q>; using Seq=vector<int>;
struct Model{double u[A],b[A][A];};
Seq parse(const string&s){Seq p;for(char c:s)p.push_back(c<='9'?c-'0':c-'a'+10);return p;}
int mod(int a){return (a+A)%A;}
int legal(const Seq&c,const Key&k){int blocked[A]={};for(int j=0;j<Q;j++)blocked[k[j]]|=1<<j;int s=1,i=0;for(int x:c){int t=s&~blocked[x];s=(((t<<1)|(t>>(Q-1)))&FULL)|(x==0?s:0);if(!s)break;i++;}return i;}
// After a consumed glyph, plaintext is determined by new phase and previous ciphertext.
// After an F hold it is zero. Two state classes per phase suffice.
double rankkey(const Seq&c,const Key&k,const Model&m){double a[Q],h[Q],na[Q],nh[Q];fill(a,a+Q,NEG);fill(h,h+Q,NEG);int p=mod(c[0]-k[0]);if(p)a[1]=m.u[p];if(!c[0])h[0]=m.u[0];for(size_t i=1;i<c.size();i++){int x=c[i],prev=c[i-1];for(int j=0;j<Q;j++){int j0=(j+Q-1)%Q,j1=(j+1)%Q;int r=mod(prev-k[j0]),t=mod(x-k[j]);na[j1]=t?max(a[j]+m.b[r][t],h[j]+m.b[0][t]):NEG;nh[j]=x==0?max(a[j]+m.b[r][0],h[j]+m.b[0][0]):NEG;}copy(na,na+Q,a);copy(nh,nh+Q,h);}return max(*max_element(a,a+Q),*max_element(h,h+Q));}
// Independent full phase/previous-plaintext state Viterbi with backtrace.
pair<double,Seq> decode(const Seq&c,const Key&k,const Model&m){constexpr int S=Q*A;array<double,S>d,n;d.fill(NEG);vector<array<int,S>>par(c.size());for(auto&x:par)x.fill(-1);int p=mod(c[0]-k[0]);if(p)d[A+p]=m.u[p];if(!c[0])d[0]=m.u[0];for(size_t i=1;i<c.size();i++){n.fill(NEG);for(int z=0;z<S;z++)if(d[z]>NEG/2){int j=z/A,r=z%A;auto add=[&](int t,int j1){int to=j1*A+t;double v=d[z]+m.b[r][t];if(v>n[to]){n[to]=v;par[i][to]=z;}};if(!c[i])add(0,j);int t=mod(c[i]-k[j]);if(t)add(t,(j+1)%Q);}d=n;}int z=max_element(d.begin(),d.end())-d.begin();double sc=d[z];Seq pseq(c.size());for(int i=(int)c.size()-1;i>=0;i--){pseq[i]=z%A;z=par[i][z];}return {sc,pseq};}
int main(){string s;cin>>s;Seq c=parse(s);Model m;fill(m.u,m.u+A,.5);for(auto&row:m.b)fill(row,row+A,.5);while(cin>>s){Seq p=parse(s);for(size_t i=0;i<p.size();i++){m.u[p[i]]++;if(i)m.b[p[i-1]][p[i]]++;}}auto norm=[](double* a){double sum=0;for(int j=0;j<A;j++)sum+=a[j];for(int j=0;j<A;j++)a[j]=log(a[j]/sum);};norm(m.u);for(auto&row:m.b)norm(row);Key k={0,0,0,0,1,4,4,9,10,18,18,18,19};int total=0,survivors=0;vector<pair<double,Key>> top;do{total++;if(legal(c,k)!=(int)c.size())continue;survivors++;double score=rankkey(c,k,m);if(top.size()<10||score>top.back().first){top.push_back({score,k});sort(top.begin(),top.end(),greater<>());if(top.size()>10)top.pop_back();}}while(next_permutation(k.begin(),k.end()));cout<<setprecision(15)<<"tested "<<total<<" survivors "<<survivors<<"\n";for(auto [score,key]:top){auto [sc,p]=decode(c,key,m);if(abs(sc-score)>1e-8)abort();int j=0;for(size_t i=0;i<p.size();i++){int v=p[i]?(p[i]+key[j++%Q])%A:0;if(v!=c[i])abort();}cout<<"score "<<score<<" mean "<<score/c.size()<<" key ";for(int x:key)cout<<x<<",";cout<<" plain ";for(int x:p)cout<<char(x<10?'0'+x:'a'+x-10);cout<<"\n";} }
