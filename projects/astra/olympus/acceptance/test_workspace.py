"""Exercise the sparse checkout in a small disposable Git repo, including a dirty source."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
import subprocess as sp
import sys
import shutil

TOOL = Path(__file__).resolve().parents[2] / 'workspace.py'


class WorktreeTest(TestCase):
    def setUp(self):
        work = TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.parent = Path(work.name)
        self.repo = self.parent / 'original'
        self.repo.mkdir()
        self.dst = self.parent / '日常 开发'
        self.git('init', '-q')
        for file in ['projects/astra/olympus/view.js','projects/astra/workbench/program.mjs',
                     'projects/astra/build-olympus.mjs', 'projects/astra/package.json', 'projects/astra/package-lock.json',
                     'projects/astra/reviews/hades-043/plan.js', 'projects/astra/reviews/poseidon-044/plan.js',
                     'projects/astra/reviews/transit-219/verify.mjs','projects/astra/reviews/holo-214/extract.mjs',
                     'projects/astra/reviews/space-206/survey.mjs', 'projects/astra/reviews/crew-048/design.js',
                     'projects/astra/reviews/gaia-048/design.js', 'projects/astra/reviews/panorama-210/protection.js',
                     'projects/astra/reviews/example/layout.js', 'assets/olympus/index.html', 'docs/library/LOG.md',
                     'docs/olympus/acceptance/modules.md', 'docs/olympus/plan-218/README.md',
                     'docs/olympus/transit-219/README.md','docs/olympus/transit-219/network.json',
                     'docs/olympus/transit-219/checks.json', 'LICENSE','SHA256SUMS','HANDOFF.md',
                     'assets/olympus/model.glb', 'assets/olympus/archive/old.jpg', 'docs/olympus/art.pdf']:
            p = self.repo / file
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(file, encoding='utf8')
        self.tool = self.repo / 'projects/astra/workspace.py'
        shutil.copyfile(TOOL, self.tool)
        self.git('add','.')
        self.git('-c','user.name=Workspace Test','-c','user.email=dev@example.invalid',
                 'commit','-qm','fixture')
        (self.repo/'HANDOFF.md').write_text('local edit',encoding='utf8')
        self.before = self.git('status','--porcelain')

    def git(self,*args,cwd=None):
        return sp.check_output(['git',*args],cwd=cwd or self.repo,text=True)

    def call(self,*args,ok=True):
        proc = sp.run([sys.executable,'-B',str(self.tool),*args],cwd=self.repo,capture_output=True,text=True)
        self.assertEqual(proc.returncode == 0,ok,proc.stderr)

    def tearDown(self):
        self.assertEqual(self.git('status','--porcelain'),self.before)
        self.assertEqual((self.repo/'HANDOFF.md').read_text(encoding='utf8'),'local edit')
        self.assertTrue((self.repo/'assets/olympus/model.glb').exists())

    def test_preview_and_refusals(self):
        before = self.git('worktree','list','--porcelain')
        self.call()
        for path in [self.repo, self.repo/'new', self.parent]:
            self.call('--create',path,ok=False)
        for option in ('../original','assets/**','/absolute','missing','!LICENSE','.git/config'):
            self.call('--create',self.dst,'--include',option,ok=False)
        self.assertFalse(self.dst.exists())
        self.assertEqual(self.git('worktree','list','--porcelain'),before)

    def test_expand_and_undo(self):
        self.call('--create',self.dst,'--include','docs/olympus/art.pdf','--include','assets/olympus/archive')
        self.assertTrue((self.dst/'docs/olympus/art.pdf').is_file())
        self.assertTrue((self.dst/'assets/olympus/archive/old.jpg').is_file())
        self.assertFalse((self.dst/'projects/astra/reviews/example/layout.js').exists())
        self.assertTrue((self.dst/'projects/astra/reviews/hades-043/plan.js').exists())
        self.assertFalse((self.dst/'assets/olympus/model.glb').exists())
        self.assertEqual((self.dst/'HANDOFF.md').read_text(encoding='utf8'),'HANDOFF.md')
        self.assertEqual(self.git('rev-parse','HEAD',cwd=self.dst),self.git('rev-parse','HEAD'))
        self.git('sparse-checkout','disable',cwd=self.dst)
        self.assertTrue((self.dst/'assets/olympus/model.glb').exists())
        self.assertEqual(self.git('status','--porcelain',cwd=self.dst),'')


if __name__=='__main__':
    main()
