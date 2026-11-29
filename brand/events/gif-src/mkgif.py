import subprocess
def gif(name, seq, fade=0.3, fps=12, colors=160):
    args=[]
    for f,d in seq: args+=['-loop','1','-t',str(d),'-i',f]
    fc=''; prev='[0:v]'; off=0
    for i in range(1,len(seq)):
        off+=seq[i-1][1]-fade; fc+=f'{prev}[{i}:v]xfade=transition=fade:duration={fade}:offset={off:.2f}[x{i}];'; prev=f'[x{i}]'
    fc+=f'{prev}scale=1200:-1:flags=lanczos,fps={fps},split[a][b];[a]palettegen=max_colors={colors}:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle'
    subprocess.run(['ffmpeg','-y','-loglevel','error',*args,'-filter_complex',fc,'-loop','0',name],check=True)
gif('proofs.gif',[('u1b.png',1.8),('u1a.png',2.8),('u2b.png',1.8),('u2a.png',3.0),('perf.png',3.0),('cli.png',3.0)])
gif('autofix.gif',[('issue.png',3.2),('pr.png',3.4),('routine.png',3.4)])
gif('agents.gif',[('slack.png',4.0),('wa-1.png',1.2),('wa-2.png',2.6),('wa-3.png',1.0),('wa-4.png',3.0)])
