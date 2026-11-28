// Exact outside-in F-G-F lexical feasibility on supplied projected dictionary.
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <random>
#include <sstream>
#include <string>
#include <tuple>
#include <vector>
using namespace std;
using Clock=chrono::steady_clock;
int m(int x){x%=29;return x<0?x+29:x;}
struct Rec{int a,b,x,y;};
struct Dsu{
 array<int,29> p,s,o,n,v;
 Dsu(){for(int i=0;i<29;i++){p[i]=i;s[i]=n[i]=1;o[i]=0;v[i]=-1;}}
 tuple<int,int,int> find(int x)const{int k=1,b=0;while(p[x]!=x){b=m(b+k*o[x]);k*=s[x];x=p[x];}return {x,k,b};}
 bool edge(int x,int y,int d){auto [a,k,u]=find(x);auto [b,t,w]=find(y);d=m(d-u-w);if(a==b){if(k+t==0)return d==0;int z=m(d*15*k);if(v[a]>=0)return v[a]==z;v[a]=z;return true;}
 int z=-k*t,h=m(d*t);if(n[a]<n[b]){swap(a,b);h=m(-z*h);}if(v[a]>=0&&v[b]>=0&&m(z*v[a]+h)!=v[b])return false;
 p[b]=a;s[b]=z;o[b]=h;n[a]+=n[b];if(v[a]<0&&v[b]>=0)v[a]=m(z*(v[b]-h));return true;}
 bool add(const vector<Rec>& rs){for(auto r:rs)if(!edge(r.b,r.x,m(r.y-r.a)))return false;return true;}
};
struct Candidate{string p;vector<Rec> rs;};
struct Option{array<int8_t,29> g;int rootValue;};
struct Group{int root;vector<Option> opts;};
struct Search{
 Clock::time_point end;uint64_t nodes=0,checks=0,packNodes=0;bool cutoff=false;array<int,29> F,G;vector<pair<int,int>> witness;
 vector<vector<Candidate>> cand;
 bool timeup(){if(Clock::now()>=end){cutoff=true;return true;}return false;}
 // Exact G packing for all root values. Record collision constraints on each component.
 bool pack(const Dsu& d,const vector<Rec>& rs,bool save=false){
  array<vector<array<int,3>>,29> gr; // U = sign*t + offset; G(U)=value
  for(auto r:rs){auto [a,s,o]=d.find(r.b);gr[a].push_back({s,m(r.a+o),m(r.x-r.b)});}
  vector<Group> gs;
  for(int a=0;a<29;a++)if(!gr[a].empty()){
   Group group{a,{}};for(int t=0;t<29;t++)if(d.v[a]<0||d.v[a]==t){Option z;z.g.fill(-1);z.rootValue=t;bool ok=true;for(auto [s,o,v]:gr[a]){int u=m(s*t+o);if(z.g[u]>=0&&z.g[u]!=v){ok=false;break;}z.g[u]=v;}if(ok)group.opts.push_back(z);}if(group.opts.empty())return false;gs.push_back(move(group));}
  array<int8_t,29> table;table.fill(-1);array<int,29> root;root.fill(0);
  vector<vector<int>> dom(gs.size());for(int j=0;j<(int)gs.size();j++)for(int k=0;k<(int)gs[j].opts.size();k++)dom[j].push_back(k);
  auto rec=[&](auto&& self,uint32_t mask,const vector<vector<int>>& ds)->bool{
   if((++packNodes&4095)==0&&timeup())return false;
   if(!mask)return true;
   int best=-1,minsize=100;vector<vector<int>> nd(ds.size());
   for(int i=0;i<(int)gs.size();i++)if(mask&(1u<<i)){
    for(int k:ds[i]){auto &z=gs[i].opts[k].g;bool ok=true;for(int u=0;u<29;u++)if(z[u]>=0&&table[u]>=0&&z[u]!=table[u]){ok=false;break;}if(ok)nd[i].push_back(k);}
    if(nd[i].empty())return false;if((int)nd[i].size()<minsize){best=i;minsize=nd[i].size();}
   }
   for(int k:nd[best]){auto &z=gs[best].opts[k];auto old=table;for(int u=0;u<29;u++)if(z.g[u]>=0)table[u]=z.g[u];root[gs[best].root]=z.rootValue;if(self(self,mask^(1u<<best),nd))return true;table=old;if(cutoff)return false;}
   return false;
  };
  if(!rec(rec,(1u<<gs.size())-1,dom))return false;
  if(save){for(int i=0;i<29;i++){auto [a,s,o]=d.find(i);F[i]=m(s*(d.v[a]>=0?d.v[a]:root[a])+o);G[i]=table[i]>=0?table[i]:0;}}
  return true;
 }
 // Fast necessary G consistency: detect collisions between already fixed relative U expressions.
 bool quick(const Dsu& d,const vector<Rec>& rs){
  // Only equal U expression can immediately contradict, regardless of free roots.
  int8_t seen[59][29];fill(&seen[0][0],&seen[0][0]+59*29,-1);
  for(auto r:rs){auto [a,s,o]=d.find(r.b);int u=m(r.a+o),g=m(r.x-r.b),j;if(d.v[a]>=0){u=m(u+s*d.v[a]);j=58;}else j=2*a+(s<0);int8_t &v=seen[j][u];if(v>=0&&v!=g)return false;v=g;}
  return true;
 }
 bool dfs(uint32_t mask,const vector<vector<int>>& ds,const Dsu& d,const vector<Rec>& rs,vector<pair<int,int>>& chosen){
  if((++nodes&1023)==0&&timeup())return false;if(!mask){if(!pack(d,rs,true))return false;witness=chosen;return true;}
  // Incrementally restrict candidates by signed graph and forced middle collisions.
  vector<vector<int>> nd(ds.size());int best=-1,minsize=100000;
  for(int i=0;i<(int)cand.size();i++)if(mask&(1u<<i)){
   for(int j:ds[i]){++checks;Dsu e=d;const auto &a=cand[i][j];if(!e.add(a.rs))continue;vector<Rec> q=rs;q.insert(q.end(),a.rs.begin(),a.rs.end());if(!quick(e,q))continue;nd[i].push_back(j);}
   if(nd[i].empty())return false;if((int)nd[i].size()<minsize){best=i;minsize=nd[i].size();}
  }
  for(int j:nd[best]){Dsu e=d;const auto &a=cand[best][j];assert(e.add(a.rs));vector<Rec> q=rs;q.insert(q.end(),a.rs.begin(),a.rs.end());if(!pack(e,q)){if(cutoff)return false;continue;}chosen.push_back({best,j});if(dfs(mask^(1u<<best),nd,e,q,chosen))return true;chosen.pop_back();if(cutoff)return false;}
  return false;
 }
};
int val(char c){return c<='9'?c-'0':c-'A'+10;}char sym(int x){return x<10?'0'+x:'A'+x-10;}
vector<pair<int,int>> pairs(const string&w,bool flip){vector<pair<int,int>> p;for(int i=0;i<(int)w.size()/2;i++){int a=val(w[i]),b=val(w[w.size()-1-i]);p.push_back(flip?make_pair(b,a):make_pair(a,b));}return p;}
vector<string> split(const string&s){istringstream in(s);vector<string> v;string x;while(in>>x)v.push_back(x);return v;}
int main(int argc,char**argv){assert(argc==6);ifstream f(argv[1]);string line;getline(f,line);auto words=split(line);array<vector<string>,15> lex;getline(f,line);lex[13]=split(line);getline(f,line);lex[14]=split(line);bool pf=stoi(argv[2]),cf=stoi(argv[3]),plant=stoi(argv[4]);int secs=stoi(argv[5]);vector<string> trueP;
 if(plant){mt19937 rng(3301);array<int,29> F,G;for(int &x:F)x=rng()%29;for(int &x:G)x=rng()%29;for(auto &w:words){auto p=lex[w.size()][rng()%lex[w.size()].size()];trueP.push_back(p);auto ps=pairs(p,pf);for(int i=0;i<(int)ps.size();i++){auto [a,b]=ps[i];int u=m(a+F[b]),x=m(b+G[u]),y=m(u+F[x]);w[i]=sym(cf?y:x);w[w.size()-1-i]=sym(cf?x:y);}}}
 Search s;s.end=Clock::now()+chrono::seconds(secs);s.cand.resize(words.size());vector<vector<int>> ds(words.size());vector<pair<int,int>> chosen;
 for(int i=0;i<(int)words.size();i++){auto c=pairs(words[i],cf);for(auto &p:lex[words[i].size()]){auto a=pairs(p,pf);Candidate z{p,{}};for(int j=0;j<(int)c.size();j++)z.rs.push_back({a[j].first,a[j].second,c[j].first,c[j].second});Dsu d;if(d.add(z.rs)&&s.quick(d,z.rs)&&s.pack(d,z.rs)){ds[i].push_back(s.cand[i].size());s.cand[i].push_back(move(z));}if(s.cutoff)break;}if(s.cutoff)break;}
 bool found=!s.cutoff&&s.dfs((1u<<words.size())-1,ds,Dsu(),{},chosen);cout<<"{\"pflip\":"<<pf<<",\"cflip\":"<<cf<<",\"plant\":"<<plant<<",\"status\":\""<<(found?"sat":s.cutoff?"unknown":"unsat")<<"\",\"nodes\":"<<s.nodes<<",\"checks\":"<<s.checks<<",\"packNodes\":"<<s.packNodes<<",\"domainSizes\":[";for(int i=0;i<(int)ds.size();i++){if(i)cout<<",";cout<<ds[i].size();}cout<<"]";
 if(found){vector<string> p(words.size());for(auto [i,j]:s.witness){auto &a=s.cand[i][j];p[i]=a.p;for(auto r:a.rs){int u=m(r.a+s.F[r.b]),x=m(r.b+s.G[u]),y=m(u+s.F[x]);assert(x==r.x&&y==r.y);}}cout<<",\"plaintext\":[";for(int i=0;i<(int)p.size();i++){if(i)cout<<",";cout<<"\""<<p[i]<<"\"";}cout<<"],\"f\":[";for(int i=0;i<29;i++){if(i)cout<<",";cout<<s.F[i];}cout<<"],\"g\":[";for(int i=0;i<29;i++){if(i)cout<<",";cout<<s.G[i];}cout<<"]";if(plant){int exact=0;for(int i=0;i<(int)p.size();i++)exact+=pairs(p[i],pf)==pairs(trueP[i],pf);cout<<",\"exactProjected\":"<<exact;}}
 cout<<"}\n";}
