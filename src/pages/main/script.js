
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { open: null, basis: 'budget', mode: 'velo', minutes: 20, step: 0, statsOn: false, personasOn: false, pOn: [false, false, false, false], budgetOn: false, stepOn: false };
    // langue : choisie à l'ouverture (français / anglais), gardée pendant la session
    let lg = null; try { lg = window.sessionStorage.getItem('cleo-lang'); } catch (e) {}
    if (!lg && window.__cleoLang) lg = window.__cleoLang;
    this.state.lang = lg === 'en' ? 'en' : 'fr';
    this.state.askLang = (this.props.demanderLangue ?? true) && !lg;
    this.EN = Object.assign({}, window.CLEO_DATA.en);
    this.SKIP = {"counter": 1, "photoAlt": 1, "photos": 1, "drag": 1, "pSub": 1, "withText": 1, "adrSugg": 1, "destSugg": 1, "noneText": 1, "adrStatus": 1, "destStatus": 1, "destName": 1, "foundText": 1, "mapLabel": 1, "radius": 1, "url": 1, "heroRows": 1, "bgField": 1, "skyRows": 1, "sky1": 1, "sky2": 1, "sky3": 1, "tr0": 1, "tr1": 1, "tr2": 1, "tr3": 1, "dots": 1, "runs": 1, "num": 1, "dg": 1, "cells": 1, "k0": 1};
    this.cardRefs = [0, 1, 2, 3].map((i) => (el) => { this.els.cards = this.els.cards || []; this.els.cards[i] = el; });
    this.els = {};
    this.check = this.check.bind(this);
    // ASCII en vrais caractères : chaque glyphe est du texte, coloré par runs
    const A = {"hero":{"rows":["                                                                                                                                                                                    ","                                                                                                                                                                                    ","      +                        .   +                                                                           +    .                                                               ","                                                                                                                                                                                    ","                                                           +                                                                                                                        ","               .                                                   +                                                                .                                               ","                  +                                                                                                                    .          .                           +     ","          .                            .                                                         .                         .                                                       .","                                     .                                                                      .                          +                            +               ","                                                              .                                                                                                                     ","       +                                                .                                                               +     .                                                     ","                    +              .                                                                          . .                             .                                     ","   +                                          .                                                                                                                                     ","                  +               +                                                                                                                                                 ","                                        +                                           .                                                          +                                    ","                                                                                                                                 +                                  .               ","                                                                                 .                            +                                                                     ","      +      +                                            .                                                                                                                         ","                .                            .                     .                                                          .                                           .         "," .                          .                                                                                        .          +           .                   .            +      ","                                                                                                                                                                                    ","                                                                                                                                                                                    ","                                                                                                                                                                                    ","                                                                                                                                                                                    ","                                                         ,*                                                                                                                         ","                                                         =@,                                                                                                                        ","                                                         #@=                                              ,=*#%@@@@#x=;.                                                            ","                                                        ,@@#                                           ,+%@@@@@@@@@@@@@@x;.                                                         ","                =;                 *                    =@@@,                                        ,#@@@@@@@@@@@@@@@@@@@%;                                                        ","                =;                 *                    #@@@=                                       -%@@@@@@@@@@@@@@@@@@@@@@*.                                                      ","               .##.               .#+                  ;@@@@#                                      -@@@@@@@@@@@@@@@@@@@@@@@@@x                                                      ","               x@@x              ,%@@+           ,     #@@@@@;     ,                              ,@@@@@@@@@@@@@@@@@@@@@@@@@@@=                                                     ","              -@@@@+             x@@@@-         :%    :@@@@@@%    :%                              =@@@@@@@@@@@@@@@@@@@@@@@@@@@#                                                     ","             ;@@@@@@=           =@@@@@@,        +@:   +@@@@@@@:   +@:                             *@@@@@@@@@@@@@@@@@@@@@@@@@@@@                                                     ","            :@@@@@@@@:         -@@@@@@@#.       %@+   %@@@@@@@+   %@+                             *@@@@@@@@@@@@@@@@@@@@@@@@@@@@                                                     ","           ,%@@@@@@@@%,       -@@@@@@@@@%,     :@@%  :@@@@@@@@%  :@@%                             :@@@@@@@@@@@@@@@@@@@@@@@@@@@+                                                     ","            ;@@@@@@@@;  ,+#=.  =@@@@@@@@       *@@@; +@@@@@@@@@: *@@@;         ;#,         .       x@@@@@@@@@@@@@@@@@@@@@@@@@%-   =@            @=             @@                   ","            ;@@@@@@@@--#@@@@@#;=@@@@@@@@       @@@@* @@@@@@@@@@* @@@@*    ,.  =@@@=.      +@;      .#@@@@@@@@@@@@@@@@@@@@@@@@@@%+:%-# =:-=:# # =++=:# :##################           ","            ;@@@ ;@@@@@@@@@@@@@@@@@ *@@@      =@@@@@#@@@@@@@@@@@#@@@@@   -%#.:+++++- ,;  =@@@=  .  +##@@@@@@@@@@@@@@@@@@@@@@@@@@@%@+@+#x##x@+@+#x##x@+-#@@@@@@@@@@@@@@@@x       ,:;;","            ;@@@##@@@@@@@@@@@@@@@@@#%@@@      =@@@@@@@@@@@@@@@@@@@@@@@  *@@@@;#+@x#*:@@=.#####.-#. +@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@#,=@@@@@@@@@@@@@@@@;  .,,:-====","            ;@@@@@@@@@@@@@@@@@@@@@@@@@@@      =@##%@@@@@@=-x@@@@@@##%@ .@@@@@@#-@+*x@@@@*@-@-@-@@%:;@==@#*%x=@==@==@==@==@==@==@==@==@==@==@==@xx@==@* =@@@@@@@##@@@@@@@;:-=======+=","            ;@@@+x@@@@@@@@@@@@@@@@@+#@@@      =@  *@@@@@#  ,@@@@@@  *@  @,x=+@#-@+*@@@@@@@+@+@####=;@==@#:=#=@==@==@==@==@==@==@==@==@==@==@==@--@==@* =@@@@@=.  .*@@@@@+=========@*","            ;@@@,=@@@@@@#=-=%@@@@@@,x@@@      =@  *@@@@@@%#@@@@@@@  *@  @#%#%@#+@x#@* *;@@,@,@@+#@*;@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@x,+@@@@*      @@@@@=====#====@*","            ;@@@@@@@@@@x     x@@@@@@@@@@      =@  *@@@@@@@@@@@@@@@  *@::@ *;=@x,@=+@%#%#@@#@#@@x#@*-@==@==@==@==@==@==@==@==@==@==@==@==@==@==@==@==@x:*@@@@*      @@@@@+====@====@=","           .-@@@##@@@@@*     *@@@@@#%@@@,.... =@  *@@@@@+---#@@@@@  *@::@#%#%@%#@#%@x,x=@@ @ @@=x@x=@==@==@==@==@==@==@==@==@==@==@==@==@==@==@==@==@x:*@@@@*      @@@@@=-===@===;@=","..,,,:::::::=@@@ ;@@@@@*     *@@@@@ *@@@::::::*@@@@@@@@@;   *@@@@@@@@@::@,x=+@* @;=@#+#x@@#@#@@#%@x=@@@@@@@@@@@@@@@@@@@@@@x,,,=@@@@@@@@@@@@@@@@@@@@@@x:*@@@@*      @@@@@=::;;@;;::@=","::::::::::::=@@@@@@@@@@*     *@@@@@@@@@@::::::*@@@@@@@@@;   *@@@@@@@@@::@+#x#@%#@#%@#-#+@@,@,@@;*@x=@;;@;;@;;@;;@;;@;;@;;@;   ;@;;@;;@;;@;;@;;@;;@;;@x:*@@@@*      @@@@@=::::@::::@=","::::::::::::=@@@@@@@@@@*     *@@@@@@@@@@::::::*@@@@@@@@@;   *@@@@@@@@@::@-#+*@x,@=+@#-#+@@@@@@@@@@x=@++@++@++@++@++@++@++@=   ;@++@++@++@++@++@++@++@x:*@@@@*      @@@@@=::::@::::@=","::::::::::::=@@@@@@@@@@*     *@@@@@@@@@@::::::*@@@@@@@@@;   *@@@@@@@@@::@@@@@@@@@@@@#+#x@@@@@@@@@@x=@@@@@@@@@@@@@@@@@@@@@@*   ;@@@@@@@@@@@@@@@@@@@@@@x:*@@@@*      @@@@@=::::@::::@=","************#@@@@@@@@@@%*****%@@@@@@@@@@******#@@@@@@@@@x***%@@@@@@@@@**@@@@@@@@@@@@@@@@@@@@@@@@@@%#@@@@@@@@@@@@@@@@@@@@@@%***x@@@@@@@@@@@@@@@@@@@@@@%*#@@@@%******@@@@@#****@****@#","............,*xx*+xxxxxx,....;xxxxxxxxxx-.....,xxxxxxxxx+...;xxxxxxxxx-.++x**xx-x+=xx;+-*xxxxxxxxx+,=+*x**x**x**x**x**x**x*,..,***x**x**x**x**x**x**xx,,xxxxx,.....-xxxx+....+;...-+","............=***+******:....,******+***-......*********+....*********-.;+=*=**+=+=**;+;+*--;-*+;*=,;=,++,++,++,++,++,++,++....=+,++,++,++,++,++,++,+*:.*****:.....;*****....=-...;+.",".............***-:******.....:*****;-***;......*=;-*****=,,,;*****=;-*;.=--=;*+;++=**=+=**====*=:+*,**=**=**=**=**=**=**=*+-=+-**=**=**=**=**=**=**=**..*****......;****=....=:...:-","............=xx*+xxxxxx*...:;+xxxx+*xxx+,....,=+,:+xxxxxxxxx+++xx+,:++,;*-+==x*;*==x=+=+x+*=*x*=xx-=x==x==x==x==x==x==x==x==x==x==x==x==x==x==x==x==x-,=xxxx-.....;*xxx+:...-=,..;+:","............:*xx=+xxxxxxxxxxxxxxxx*=*xxx-.....;*;.-xxxxxx;::+xxxxx;.-x-,+++*-*+=x=*x***xxx=-=+x+++=:**;**;-=;**;**;**;**;**;**;**;*x;**;**;**;*+;=*;**,;xxxx+:. ..-xxxxx-........,==","............;**************************+,.....-**********=--*********+,.;----+=;*;=-:;;,,++*++,;:..;*+=*+=*+=*+=*+=*+=*+=*+=*+=*+=*#+*+=*+=++=++=*+=*-.-****************:...........","............-**=,=****************-,***-......=*****=***+==+****=****=...;;,.-=====,.:...;;;;.....:==*=*=*=++=*=*=*=++=*+********+*+*+++=+-*=*=++=*=*=:*****************;...........","............,+xxxxxx+=.,-+x+=-,:*xxxxx*x=......-xxx+:-xxxxxxxxx+:-xxx+:........,=;;........::......,:=====*=============;;-xxx+=;#####x:.,,,,,:.*=:,,,.,::::::::;:::::::::..........","............;=====-;;,........,-========,......-xx=..-xxxxxxxx=..-xx=.............................;==================;:;;;====:.....................................................","..............,;;:,,. ...........;;;;;;,........:*=...:*******=...:*=..............................;;;;;;;;;;;;;;;;;,,;;;;;;;;;:...................................................."],"cols":["____________________________________________________________________________________________________________________________________________________________________________________","____________________________________________________________________________________________________________________________________________________________________________________","______S________________________S___S___________________________________________________________________________S____S_______________________________________________________________","____________________________________________________________________________________________________________________________________________________________________________________","___________________________________________________________S________________________________________________________________________________________________________________________","_______________S___________________________________________________S________________________________________________________________S_______________________________________________","__________________S____________________________________________________________________________________________________________________S__________S___________________________S_____","__________S____________________________S_________________________________________________________S_________________________S_______________________________________________________S","_____________________________________S______________________________________________________________________S__________________________S____________________________S_______________","______________________________________________________________S_____________________________________________________________________________________________________________________","_______S________________________________________________S_______________________________________________________________S_____S_____________________________________________________","____________________S______________S__________________________________________________________________________S_S_____________________________S_____________________________________","___S__________________________________________S_____________________________________________________________________________________________________________________________________","__________________S_______________S_________________________________________________________________________________________________________________________________________________","________________________________________S___________________________________________S__________________________________________________________S____________________________________","_________________________________________________________________________________________________________________________________S__________________________________S_______________","_________________________________________________________________________________S____________________________S_____________________________________________________________________","______S______S____________________________________________S_________________________________________________________________________________________________________________________","________________S____________________________S_____________________S__________________________________________________________S___________________________________________S_________","_S__________________________S________________________________________________________________________________________S__________S___________S___________________S____________S______","____________________________________________________________________________________________________________________________________________________________________________________","____________________________________________________________________________________________________________________________________________________________________________________","____________________________________________________________________________________________________________________________________________________________________________________","____________________________________________________________________________________________________________________________________________________________________________________","_________________________________________________________ab_________________________________________________________________________________________________________________________","_________________________________________________________bca________________________________________________________________________________________________________________________","_________________________________________________________bcb______________________________________________ddeefffffeeedd____________________________________________________________","________________________________________________________accc___________________________________________defffffffffffffffedd_________________________________________________________","________________ba_________________b____________________bccca________________________________________deffffffffffffffffffffd________________________________________________________","________________ba_________________b____________________ccccb_______________________________________dffffffffffffffffffffffFed______________________________________________________","_______________defd_______________dfe__________________acccCc______________________________________dfffffffffffFfffffffffffffE______________________________________________________","_______________effe______________dfffe___________a_____bccccca_____a______________________________dffffffffffffFfffffffffffffFd_____________________________________________________","______________dffffe_____________effffd_________ac____accccccc____ac______________________________efffffffffffFffffffffffffffff_____________________________________________________","_____________dffffffe___________effffffd________bca___BcccCccca___Bca_____________________________effffffffffffffffffffffffffff_____________________________________________________","____________dffffffffd_________dffffffffd_______ccb___ccccccccb___ccb_____________________________effffffffffffffffffffffffffff_____________________________________________________","___________dfggggggggfd_______dfggggggggfd_____accc__accccccccc__aCcc_____________________________dfffffffffffffffffffffffffgfe_____________________________________________________","____________acccccccca__abcba__bcccccccc_______bccca_bccccccccca_bccca_________dFd_________d_______efffffggfffffffffffggfffggga___bc____________Cb_____________ff___________________","____________accccccccaabcccccbabcccccccc_______ccccb_ccccccccccb_ccccb____dd__efffed______efd______dggggfgfggggggfgfggggggggggccbacab_baabab_b_bbbbab_aBbbbbbbbggbbbbbbbb___________","____________accc_acccccccccccccccCc_bccc______bcccccbccccccccccCBccccC___dfeddggggGg_dd__efffd__d__bbgggggGgggggggggggggggggcccccccbcbcbbcbcbcbcgbcbcbabccccccccccccccccb_______aaaa","____________acccbccccccccccccccccccbcccc______bccccccccccgggcccccccccC__eFfffgcbcbbbdffddggGggddfd_bcccggggggggggggggggggggCcccCccccccccCcccccccgccccbabcccccccccccccccca__aaaaabbbb","____________acccccccccccccCccccccccccccc______bcbbcccccggggggcccccbbcc_dcccccCbacbbgffffEcacacdfffdacbbcggggggggGgggggggbcbbcbbcbbcbbcbbcbbcbbGgggbbcB_bcccccccbbcCcccccaaabbbbbbbbb","____________acccbbcccccccccccccccccbcccc______bc__bccccgg__dgGcccc__bc__cabbbcbacbbcccccccbcbcgggggacbbggdggbcbbgbbcbbcbbcbbcbbcbbcbbcbbcbbcbbggggbbcb_bcccccba__abccccCbbbbbbbbbbcb","____________acCcabccccccbbabcccccccabccc______bc__bcccccgggggccccc__bc__cBcccccbcbbcb_baccacaccbbcbaGggggggggggcccccccccccccccccccccccccccggggggggggggabccccb______cccccbbbbbbbbbbcb","____________acccccccCccb_____bcccccccccc______bc__bccccccccccccccc__bcaac_babcbacbbccbccccbcbCcbccbagggcgggggggbcbbcbbcbbcbbcbbcbbcbbcbbcbgcggggggggcgabccccb______cccccbbbbbcbbbbcb","___________aacCCbccccccb_____bcccccbccccaaaaa_bc__bcccccbaaabccccc__bcaaCbcccccbccccbabbcc_c_ccbbcbBgggcgggggggbcbbcbbcbbcbbcbbcbbcbbcbbcbgcggggggggcgabccccb______cccccbabbbcbbbacb","aaaaaaaaaaaabccc_acccccb_____bccccc_bcccaaaaaabccccccccca___bcccccccccaacabbbcb_cabccBcbccbcbcccccbbgggcgggggggcccccccccCcbaaabcccccccccccgcggggggggcgabccccb______cccccBaaaacaaaacb","aaaaaaaaaaaabccccccccccb_____bccccccccccaaaaaabccccccccca___bcccccccccaacbcbbccBccccbabbccacaccabcbbgggcggGggggacaacaacaaCa___acaacaacaacagcggggggggcgabccccb______cccccbaaaacaaaacb","rrrrrrrrrrrrbbbbbbbbbbbb_____bbbbbbbbbbbrrrrrrbbbbbbbbbbr___bbbbbbbbbbrrbrbbbbbrbbbbbrbbbbbbbbbbbbbbgggbgggggggbbbbbbbbbbbb___rbbbbbbbbbbbgbggggggggbgrbbbbbb______bbbbbbrrrrbrrrrbb","rrrrrrrrrrrrbbbbbbbbbbbb_____bbbbbbbbbbbrrrrrrbbbbbbbbbbr___bbbbbbbbbbrrbbbbbbbbbbbbbbbbbbbbbbbbbbbbgggbgggggggbbbbbbbbbbbb___rbbbbbbbbbbbgbggggggggbgrbbbbbb______bbbbbbrrrrbrrrrbb","bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbgbbbbbgbbgbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbgbbgbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","rrrrrrrrrrrrrbbbbbbbbbbbrrrrrrbbbbbbbbbbbrrrrrrbbbbbbbbbbrrrrbbbbbbbbbbrbbbbbbbbbbbbbrbrbbbbbbbbbbbrbbbbbbbbbbbbbbbbbbbbbbbrrrrbbbbbbbbbbbbbbbbbbbbbbbrrbbbbbrrrrrrrbbbbbrrrrbrrrrrb","rrrrrrrrrrrrbbbbbbbbbbbrrrrrrbbbbbbbbbbrrrrrrrbbbbbbbbbbrrrrbbbbbbbbbrrrbbbbbbbbbbbbrbrbbbrrrbbrbbrrbrbbrbbrbbrbbrbbrbbrbbrrrrbbrbbrbbrbbrbbrbbrbbrbbrrbbbbbrrrrrrrbbbbbrrrrbrrrrrbr","rrrrrrrrrrrrrbbbrrbbbbbbrrrrrrbbbbbrrbbbrrrrrrrbbrrbbbbbbrrrrbbbbbbrrbrrbrrbrbbrbbbbbbbbbbbbbbbbrbbrbbbbbbbbbbbbbbbbbbbbbbbrbbrbbbbbbbbbbbbbbbbbbbbbbbrrbbbbbrrrrrrrbbbbbrrrrbrrrrrr","rrrrrrrrrrrrbbbbbbbbbbbbrrrrrbbbbbbbbbbbrrrrrrbbrrbbbbbbbbbbbbbbbbrrbbrrbrbbbbbrbbbbbbbbbbbbbbbbbbrbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbrrbbbbbrrrrrrrbbbbbrrrrrbrrrrbr","rrrrrrrrrrrrrbbbbbbbbbbbbbbbbbbbbbbbbbbbrrrrrrrbrrrbbbbbgrrrbgbbbbrrrbrrbbbbrbbbbbbbbbbbbbbbbbbggggrbbrbgrrggbgrbgrbbrbbrbbrbbrbbrbbrbbrbbrbbrggrbgrbbrrbbbbbrr_rrrbbbbbrrrrrrrrrrbb","rrrrrrrrrrrrrbbbbbbbbbbbbbbbbbbbbbbbbbbbrrrrrrrbbbbbbbbbbbrbbbbbbbbbbbrdgggggbbrbrbbddddrbbbbbrdddrrbbbbbggggggggggggggggbbbbbbbbbbbggbbbbbbbbbbbbbbbbrrbbbbbbbbbbbbbbbbrrrrrrrrrrrr","rrrrrrrrrrrrrbbbrbbbbbbbbbbbbbbbbbrrbbbrrrrrrrbbbbbbbbbbbbbbbbbbbbbbbbrrrdddrrbbbbbrrdrrrddddrrrrrrbbbgggggggggggggggggggggbbbbbggggggggbbrbbbbbbbbbbbrbbbbbbbbbbbbbbbbbrrrrrrrrrrrr","rrrrrrrrrrrrrbbbbbbbbbrrrbbbbrrrbbbbbbbbbrrrrrrrbbbbrrbbbbbbbbbbrrbbbbrrrrrrrrrddddrrrrrrrrddrrrrrrddddddggdgddddddgdgdgddggggbbgeggggerrrrrrrrrbbrrrrrrrrrrrrrrgrrrrrrrrrrrrrrrrrrr","rrrrrrrrrrrddggggggdddrrrrrrrrdggggggggddrrrrrrrbbbrrrbbbbbbbbbrrrbbbrrrrrrrrrrrrrrrrrrrrrrrrrrrrrddddddddddddddddddddddddddgddrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr","rrrrrrrrrrrrrrddddddd_rrrrrrrrrrrdddddddrrrrrrrrrbbrrrrbbbbbbbbrrrrbbrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrdddddddddddddddddddddddddddddrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"]}};
    const PAL = { a: '#165C56', b: '#2A9D8F', c: '#7EE2D2', d: '#96462A', e: '#FF8243', f: '#FFA56E', g: '#FFD678', h: '#466E6A', r: '#1E6F66', S: '#4F8F87' };
    const GLOW = { c: 1, f: 1, g: 1 };
    const hash = (r, c) => (((r * 73856093) ^ (c * 19349663)) >>> 0) % 1000 / 1000;
    const toRuns = (line, cl, r, pal) => {
      const runs = []; let cur = null;
      for (let c = 0; c < line.length; c++) {
        const k = cl[c], up = k !== '_' && k !== 'S' && k !== 'B' && k === k.toUpperCase() && pal === PAL;
        const base = up ? k.toLowerCase() : k;
        const special = k === 'S' || up;
        if (!special && cur && cur.k === k) { cur.t += line[c]; continue; }
        const col = k === '_' ? 'inherit' : (pal[base] || 'inherit');
        const anim = k === 'S' ? 'flick ' + (2 + hash(r, c) * 3).toFixed(2) + 's steps(2) ' + (-hash(c, r) * 5).toFixed(2) + 's infinite'
          : (up ? 'flick ' + (1.4 + hash(r, c) * 2).toFixed(2) + 's steps(2) ' + (-hash(c, r) * 4).toFixed(2) + 's infinite' : 'none');
        cur = { k: special ? null : k, t: line[c], c: col, bg: pal.bgOf ? (pal.bgOf[k] || 'transparent') : 'transparent', g: GLOW[base] && pal === PAL ? '0 0 6px ' + col : 'none', a: anim };
        runs.push(cur);
      }
      return runs;
    };
    // arrière-plan animé de la section parcours : champ de glyphes qui monte lentement (texte réel, animé en CSS)
    const G = '.·:+*×'; const half = [];
    for (let r = 0; r < 100; r++) {
      let t = '';
      for (let c = 0; c < 190; c++) { const h = hash(r * 7 + 3, c * 13 + 1); t += h < 0.045 ? G[Math.floor(hash(c, r) * G.length)] : ' '; }
      const h2 = hash(r, 99);
      half.push({ t, c: h2 < 0.15 ? '#FF8243' : (h2 < 0.45 ? '#2A9D8F' : '#1E7F74'), a: 'drift ' + (6 + h2 * 8).toFixed(1) + 's ease-in-out ' + (-h2 * 9).toFixed(1) + 's infinite alternate' });
    }
    this.bgField = half.concat(half);
    // ciels étoilés entre les sections : même champ de glyphes, qui scintille
    const sky = (seed, cols3) => {
      const rows = [];
      for (let r = 0; r < 12; r++) {
        let t = '';
        for (let c = 0; c < 190; c++) { const h = hash(r * 11 + seed, c * 17 + 2); t += h < 0.05 ? G[Math.floor(hash(c, r + seed) * G.length)] : ' '; }
        const h2 = hash(r + 70 + seed, 7);
        rows.push({ t, c: h2 < 0.15 ? cols3[0] : (h2 < 0.5 ? cols3[1] : cols3[2]), a: 'flick ' + (2.2 + h2 * 3).toFixed(1) + 's steps(2) ' + (-h2 * 4).toFixed(1) + 's infinite, drift ' + (7 + h2 * 6).toFixed(1) + 's ease-in-out ' + (-h2 * 5).toFixed(1) + 's infinite alternate' });
      }
      return rows;
    };
    this.sky1 = sky(31, ['#FFC858', '#5CC4B5', '#2A9D8F']);
    this.sky2 = sky(57, ['#FF8243', '#5CC4B5', '#2A9D8F']);
    this.sky3 = sky(83, ['#FF8243', '#2A9D8F', '#1E7F74']);
    this.heroRows = A.hero.rows.map((line, r) => ({ runs: toRuns(line, A.hero.cols[r], r, PAL), a: r >= 47 ? 'wave ' + (2.6 + (r % 3) * 0.4) + 's ease-in-out ' + (-r * 0.37).toFixed(2) + 's infinite alternate' : 'none' }));
  }
  componentDidMount() {
    this.__onLang = (e) => { if (e && e.key && e.key !== 'cleo-lang') return; let l = null; try { l = window.sessionStorage.getItem('cleo-lang'); } catch (x) {} if (l && l !== this.state.lang) this.setState({ lang: l, askLang: false }); };
    window.addEventListener('storage', this.__onLang);
    // lien « profil » des autres pages : ouvre directement la fenêtre de profil
    const h = (window.__dcHash || '') + ' ' + (window.location.hash || '');
    if (h.indexOf('profil') >= 0 && window.CleoConfig) window.CleoConfig.open();
    this.onScroll = () => { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = null; this.check(); }); };
    window.addEventListener('scroll', this.onScroll, true);
    window.addEventListener('resize', this.check);
    this.t1 = setTimeout(this.check, 250);
    this.t2 = setTimeout(this.check, 1200);
  }
  componentWillUnmount() {
    window.removeEventListener('storage', this.__onLang);
    window.removeEventListener('scroll', this.onScroll, true);
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.check);
    clearTimeout(this.t1); clearTimeout(this.t2);
  }
  check() {
    const vh = window.innerHeight || 900;
    const seen = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < vh * 0.85 && r.bottom > 0; };
    const next = {};
    // repli : si les repères ne sont pas disponibles, tout s'affiche directement
    if (!this.els.steps && !this.els.stats && !this.els.personas) { if (!this.state.statsOn) this.setState({ statsOn: true, personasOn: true, pOn: [true, true, true, true], budgetOn: true, stepOn: true }); return; }
    if (!this.state.statsOn && this.els.stats && this.els.stats.getBoundingClientRect().top < vh * 0.7) next.statsOn = true;
    if (!this.state.personasOn && seen(this.els.personas)) next.personasOn = true;
    // profils : déclenchés un par un, quand le haut de la carte dépasse 70 % de la hauteur de l'écran
    const cards = this.els.cards || [];
    if (this.state.pOn.some((v) => !v)) {
      const pOn = this.state.pOn.map((v, i) => { if (v) return true; const el = cards[i]; if (!el) return this.state.personasOn || next.personasOn || false; const r = el.getBoundingClientRect(); return r.top < vh * 0.7 && r.bottom > 0; });
      if (pOn.some((v, i) => v !== this.state.pOn[i])) next.pOn = pOn;
    }
    if (!this.state.budgetOn && this.els.budget && this.els.budget.getBoundingClientRect().top < vh * 0.55) next.budgetOn = true;
    if (!this.state.stepOn && seen(this.els.steps)) next.stepOn = true;
    if (Object.keys(next).length) this.setState(next);
  }
  setLang(l) { try { window.sessionStorage.setItem('cleo-lang', l); } catch (e) {} window.__cleoLang = l; this.setState({ lang: l, askLang: false }); }
  fmt(s) {
    s = String(s);
    if (this.state.lang !== 'en') return s;
    return s.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/(\d) (\d{3})/g, '$1,$2').replace(/ %/g, '%').replace(/(\d) M$/, '$1M').replace(/^(.+?) €$/, '€$1');
  }
  trS(s) {
    const EN = this.EN;
    if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
    if (!/[A-Za-zÀ-ÿ€%]/.test(s) || /[#(]|\.dc\.html|^data:|^\/_blob/.test(s)) return s;
    let m;
    const num = (x) => x.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/(\d+(?:\.\d+)?) €/g, '€$1').replace(/(\d) %/g, '$1%');
    const MODES = { 'à pied': 'on foot', 'à vélo': 'by bike', 'en transports': 'by public transport', 'en voiture': 'by car' };
    if ((m = /^Cléo reçoit (\d+) € si tu choisis cette offre\.?$/.exec(s))) return 'Cléo gets €' + m[1] + ' if you choose this offer.';
    if ((m = /^Cléo reçoit (\d+) € si tu la choisis\.?$/.exec(s))) return 'Cléo gets €' + m[1] + ' if you pick it.';
    if ((m = /^[Cc]alcul · (\d+) postes · (\d+) offres comparées · loyer inclus$/.exec(s))) return 'Calculation · ' + m[1] + ' items · ' + m[2] + ' offers compared · rent included';
    if ((m = /^Ta clé se forme : (\d+) sur 8, encore (\d+)$/.exec(s))) return 'Your key is taking shape: ' + m[1] + ' of 8, ' + m[2] + ' to go';
    if ((m = /^(.+?) · (\d+) min (à pied|à vélo|en transports|en voiture)$/.exec(s))) return num(m[1]) + ' · ' + m[2] + ' min ' + MODES[m[3]];
    if ((m = /^Secteur de recherche : (.+), (\d+) logements partenaires$/.exec(s))) return 'Search area: ' + this.trS(m[1]) + ', ' + m[2] + ' partner homes';
    if ((m = /^(Studio meublé, \d+ m²|T1 meublé, \d+ m²), (.+)$/.exec(s))) return this.trS(m[1]) + ', ' + m[2];
    if (/, reste à vivre /.test(s)) return num(s.split(', ').map((p) => { const q = /^(.+?) ([\d.,]+ €|€[\d.,]+)$/.exec(p); return q ? (this.trS(q[1]) + ' ' + q[2]) : p; }).join(', ').replace('reste à vivre', 'left to live on'));
    if (s.indexOf(', ') > 0) { const parts = s.split(', '); if (parts.some((q) => Object.prototype.hasOwnProperty.call(EN, q))) return parts.map((q) => this.trS(q)).join(', '); }
    if (/€|\d %/.test(s)) return num(s);
    return s;
  }
  tr(v, key) {
    if (typeof v === 'string') return this.trS(v);
    if (Array.isArray(v)) return (key && this.SKIP[key]) ? v : v.map((x) => this.tr(x));
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) { const o = {}; for (const k in v) o[k] = this.SKIP[k] ? v[k] : this.tr(v[k], k); return o; }
    return v;
  }
  renderVals() {
    const base = this.__vals();
    const en = this.state.lang === 'en';
    const out = en ? this.tr(base) : base;
    const on = (b) => (b ? '#FCF5ED' : 'transparent');
    return Object.assign(out, this.pmVals(), {
      isFr: !en, isEn: en, askLang: !!this.state.askLang,
      toTop: this.bindTop,
      pickFr: () => this.setLang('fr'), pickEn: () => this.setLang('en'),
      frPressed: en ? 'false' : 'true', enPressed: en ? 'true' : 'false',
      frBg: on(!en), frFg: en ? '#9DBDB8' : '#04201F', enBg: on(en), enFg: en ? '#04201F' : '#9DBDB8'
    });
  }
  __vals() {
    const st = this.state;
    const roll = (str, on, base) => String(this.fmt(str)).split('').map((ch, i) => {
      const d = /[0-9]/.test(ch);
      return { d, nd: !d, ch, y: on && d ? -parseInt(ch, 10) : 0, delay: ((base || 0) + i * 0.07).toFixed(2) };
    });
    // étapes
    const S = [
      { tag: 'Profil', title: 'Dis-nous ton budget et ta destination', text: 'Ton argent chaque mois, ta fac ou ton travail, et jusqu’où tu acceptes d’aller : à pied, à vélo, en transports ou en voiture.', tip: 'Deux minutes suffisent. Tes réponses ne sont jamais revendues.' },
      { tag: 'Logement', title: 'Reçois cinq logements, pas trois cents', text: 'Le moins cher, le meilleur équilibre, le plus central, une colocation et le plus grand, tous dans ton budget et ton secteur. Tu demandes une visite en un clic.', tip: 'L’agence répond sous 48 h, et Cléo te prévient.' },
      { tag: 'Contrats', title: 'Choisis tes contrats, classés pour toi', text: 'Énergie, internet, assurance, mobile, banque : classés selon ce que tu paies. Les commissions de Cléo sont récapitulées à la fin.', tip: 'Ton forfait actuel est déjà bon ? Cléo te dit de le garder.' },
      { tag: 'Démarches', title: 'Coche tes démarches, dans l’ordre', text: 'Du bail au changement d’adresse, une seule démarche mise en avant à la fois, datée, avec un rappel la veille.', tip: 'Celles faites via Cléo se cochent toutes seules.' }
    ];
    const steps = S.map((s, i) => ({
      tag: s.tag, num: '0' + (i + 1), selected: String(i === st.step),
      go: () => this.setState({ step: i, stepOn: true })
    }));
    const on = (i) => st.stepOn && st.step === i;
    // chiffres du départ (sources du dossier)
    const stats = [
      { v: '963 €', color: '#FF8243', label: 'à avancer avant le premier loyer : dépôt de garantie et frais d’agence', src: 'FAGE' },
      { v: '52 %', color: '#FFC858', label: 'des étudiants ont moins de 200 € une fois le loyer payé', src: 'FAGE' },
      { v: '3,01 M', color: '#5CC4B5', label: 'd’étudiants en France en 2024-2025, un public qui se renouvelle', src: 'SIES' },
      { v: '51 %', color: '#FCF5ED', label: 'seulement savent qu’un comparateur peut être lié aux fournisseurs', src: 'Médiateur national de l’énergie' }
    ].map((s, i) => Object.assign({}, s, { num: roll(s.v, st.statsOn, i * 0.15), barW: st.statsOn ? '100%' : '0%', barDelay: (i * 0.25).toFixed(2) }));
    // personas fictifs
    const P = [
      { code: 'PREMIER DÉPART', name: 'Inès, 19 ans', who: 'L1 à Nancy, arrive d’Épinal', img: 'assets/img/eb742a3be4e6.webp', alt: 'Portrait pixel art d’Inès', need: 'tout mettre en place pour la première fois, sans savoir par où commencer.', does: 'un studio meublé rue d’Arlon à Vandœuvre, quatre contrats et une checklist datée.', kpis: [['490 €', 'Loyer / mois', '#FCF5ED'], ['8/8', 'démarches faites', '#FFC858']] },
      { code: 'ÉTUDIANTE INTERNATIONALE', name: 'Amara, 22 ans', who: 'Master en échange, arrive de Dakar', img: 'assets/img/ceb8e308c8a8.webp', alt: 'Portrait pixel art d’Amara', need: 'un garant et un compte bancaire alors qu’elle n’a aucun historique en France.', does: 'la garantie Visale à la place d’un garant, et un compte en ligne ouvert à distance.', kpis: [['0 €', 'de garant à trouver', '#5CC4B5'], ['48 h', 'pour ouvrir le compte', '#FFC858']] },
      { code: 'JEUNE ACTIF', name: 'Théo, 24 ans', who: 'Premier CDI dans l’agglomération nancéienne', img: 'assets/img/157fe61ca5f4.webp', alt: 'Portrait pixel art de Théo', need: 'habiter à moins de 15 minutes en voiture de son travail, avec la fibre pour télétravailler.', does: 'un secteur calculé autour de son bureau et un budget fixé à partir de son salaire.', kpis: [['15 min', 'jusqu’au travail', '#FF8243'], ['1 750 €', 'salaire saisi', '#FCF5ED']] },
      { code: 'COLOCATION', name: 'Chloé, 20 ans', who: 'Colocation à trois, quartier gare', img: 'assets/img/19f96235d534.webp', alt: 'Portrait pixel art de Chloé', need: 'partager les contrats et les factures sans que tout repose sur elle.', does: 'des contrats au nom des trois colocataires et les factures réparties automatiquement.', kpis: [['3', 'colocataires', '#5CC4B5'], ['37 €', 'de contrats chacun', '#FFC858']] }
    ];
    // chaque profil se révèle quand SA carte arrive dans l'écran (pas toute la section d'un coup)
    const personas = P.map((p, i) => { const on = st.pOn[i]; const d = (i % 2) * 0.15; return Object.assign({}, p, {
      setEl: this.cardRefs[i],
      op: on ? 1 : 0, tf: on ? 'none' : ('translate(' + (i % 2 ? 80 : -80) + 'px, 50px) scale(0.92)'), blur: on ? 0 : 10, delay: d.toFixed(2),
      clip: on ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', imgDelay: (d + 0.3).toFixed(2), scanTop: on ? '100%' : '0%', scanOp: on ? 0 : 1, scanFade: (d + 1.4).toFixed(2),
      kpis: p.kpis.map(([v, label, color], j) => ({ label, color, num: roll(v, on, d + 0.9 + j * 0.12) }))
    }); });
    return {
      steps, stats, personas, activeStep: S[st.step],
      show0: st.step === 0, show1: st.step === 1, show2: st.step === 2, show3: st.step === 3,
      n0: roll('900 €', on(0), 0.2), n1: roll('490 €', on(1), 0.2), n2: roll('71,31 €', on(2), 0.2), n3: roll('5/8', on(3), 0.2),
      nb: roll('562 €', st.budgetOn, 0.1),
      ...(() => { const on = st.budgetOn, V = [[490, '0px'], [33, '22px'], [23, '18px'], [6, '14px'], [10, '14px']]; const out = {}; let t = 0.2;
        V.forEach(([g, mw], i) => { out['b' + i] = { g: on ? g : 0, mw: on ? mw : '0px', o: on ? 1 : 0, d: t.toFixed(2) }; t += i === 0 ? 0.6 : 0.2; }); return out; })(),
      heroRows: this.heroRows, bgField: this.bgField, sky1: this.sky1, sky2: this.sky2, sky3: this.sky3,
      setSteps: (el) => { this.els.steps = el; }, setStats: (el) => { this.els.stats = el; },
      setPersonas: (el) => { this.els.personas = el; }, setBudget: (el) => { this.els.budget = el; },
      openModal: () => window.CleoConfig && window.CleoConfig.open()
    };
  }
}
