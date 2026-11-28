import subprocess,sys
def gif(name, seq, fade=0.35, fps=12, colors=128):
    args=[]; 
    for f,d in seq: args+=['-loop','1','-t',str(d),'-i',f]
    fc=''; prev='[0:v]'; off=0
    for i in range(1,len(seq)):
        off+=seq[i-1][1]-fade
        out=f'[x{i}]'; fc+=f'{prev}[{i}:v]xfade=transition=fade:duration={fade}:offset={off:.2f}{out};'; prev=out
        off=off  # cumulative already includes fades
    fc+=f'{prev}fps={fps},split[a][b];[a]palettegen=max_colors={colors}:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle'
    subprocess.run(['ffmpeg','-y','-loglevel','error',*args,'-filter_complex',fc,'-loop','0',name],check=True)
gif('proofs.gif',[('p-ui.png',3.2),('p-api.png',3.2),('p-perf.png',3.2),('p-cli.png',3.2)])
gif('autofix.gif',[('f-issue.png',3.2),('f-pr.png',3.6),('f-routine.png',3.8)])
gif('agents.gif',[('a-slack.png',4.2),('a-wa-1.png',1.3),('a-wa-2.png',2.8),('a-wa-3.png',1.2),('a-wa-4.png',3.2)])
