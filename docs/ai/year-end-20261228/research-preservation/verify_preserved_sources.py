#!/usr/bin/env python3
"""Read-only verification of already-restored committed PR source objects."""
import argparse, hashlib, json, os, re, subprocess
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--repository',required=True);p.add_argument('--manifest',required=True);a=p.parse_args()
repo=Path(a.repository).resolve();manifest=Path(a.manifest).resolve();m=json.loads(manifest.read_text())
assert m['repository']=='Koki-Minoda/badugi-app'
assert len(m['prs'])==45 and len({x['pr']for x in m['prs']})==45
assert sum(x['classification']=='D'for x in m['prs'])==44
assert [x['pr']for x in m['prs']if x['classification']=='C']==[456]
def git(*args):
 q=subprocess.run(['git','-c','gc.auto=0','-C',str(repo),*args],capture_output=True,env=dict(os.environ,GIT_OPTIONAL_LOCKS='0'))
 if q.returncode:raise RuntimeError('git verification failed at '+args[0])
 return q.stdout
for b in m['bundles']:
 f=manifest.parent/b['file'];assert f.stat().st_size==b['bytes'];assert hashlib.sha256(f.read_bytes()).hexdigest()==b['sha256']
 git('bundle','verify',str(f))
files=0;blobs={};trees=0
for r in m['prs']:
 sha=r['head'];assert re.fullmatch('[0-9a-f]{40}',sha)
 git('cat-file','-e',sha+'^{commit}');assert git('rev-parse',sha+'^{tree}').decode().strip()==r['tree'];trees+=1
 for f in r['snapshotFiles']:
  q=subprocess.run(['git','-C',str(repo),'rev-parse',sha+':'+f['path']],capture_output=True)
  actual=q.stdout.decode().strip()if q.returncode==0 else None
  assert actual==f['headBlob'],('blob mismatch',r['pr'],f['path']);files+=1
  if actual and actual not in blobs:
   raw=git('cat-file','blob',actual);assert len(raw)==f['bytes'];assert hashlib.sha256(raw).hexdigest()==f['sha256'];blobs[actual]=True
fsck=git('fsck','--full','--no-dangling')
print(json.dumps({'status':'PASS_COMMITTED_SOURCE_VERIFICATION','heads':len(m['prs']),'trees':trees,'snapshotFiles':files,'uniqueBlobs':len(blobs),'bundleSha256AndBytesMatch':True,'gitFsckExitCode':0,'networkFetch':False,'researchExecution':False}))
