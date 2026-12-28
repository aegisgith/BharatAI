// One line for every sector (28 Dec 2026): a single line runs across the page and, half way,
// draws the sector's own sign: a heartbeat, a price chart, rows of a crop, a radar. It is the
// hero of the 22 sector pages and the small sign on the cards of /sectors.
//
// Space: 1440 x 200, the ground at y = 150, the sign between x = 480 and x = 960 (the cards of
// /sectors show only that part). `line` is the long line, `sign` the parts drawn after it.
// Strokes only, one weight, no fill, no emblem and no logo.
const GROUND = 'M0 150H1440'
const r1 = (n) => Math.round(n * 10) / 10
const circle = (x, y, r) => `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
const range = (n) => Array.from({ length: n }, (_, i) => i)

const sprout = (x, h) => {
  const y = 150 - h
  const leaf = (at, dir, w) => `M${x} ${at}c${dir * w * 0.1} ${-w * 0.55} ${dir * w * 0.6} ${-w * 0.85} ${dir * w} ${-w * 0.8}c${-dir * w * 0.02} ${w * 0.5} ${-dir * w * 0.45} ${w * 0.85} ${-dir * w} ${w * 0.8}`
  const parts = [`M${x} 150V${y}`, leaf(y + 4, 1, 22), leaf(y + 4, -1, 22)]
  if (h > 50) parts.push(leaf(y + 30, 1, 18), leaf(y + 30, -1, 18))
  if (h > 82) parts.push(leaf(y + 56, 1, 15), leaf(y + 56, -1, 15))
  return parts.map((p) => p.replace(/-?\d+\.\d+/g, (n) => r1(+n))).join('')
}
const turbine = (x, hub, len, turn) => {
  const blade = (deg) => {
    const a = (deg * Math.PI) / 180
    const tip = [x + Math.cos(a) * len, hub + Math.sin(a) * len]
    const side = [x + Math.cos(a + 0.22) * len * 0.36, hub + Math.sin(a + 0.22) * len * 0.36]
    return `M${x} ${hub}L${r1(side[0])} ${r1(side[1])}L${r1(tip[0])} ${r1(tip[1])}Z`
  }
  return `M${x} 150V${hub}` + [turn, turn + 120, turn + 240].map(blade).join('') + circle(x, hub, 4)
}
const gear = (cx, cy, r, teeth) => {
  const pts = []
  for (const i of range(teeth)) {
    const a = (i / teeth) * Math.PI * 2, s = (Math.PI * 2) / teeth
    for (const [f, rr] of [[0, r], [0.22, r + 9], [0.5, r + 9], [0.72, r]]) pts.push([cx + Math.cos(a + f * s) * rr, cy + Math.sin(a + f * s) * rr])
  }
  return 'M' + pts.map((p) => p.map(r1).join(' ')).join('L') + 'Z' + circle(cx, cy, r * 0.42)
}

export const SECTOR_ART = {
  // A heartbeat.
  'ai-in-healthcare': {
    line: 'M0 150H468C476 124 492 124 500 150H528L540 162L564 34L592 192L610 150H640C652 112 680 112 692 150H764C772 124 788 124 796 150H824L836 162L860 34L888 192L906 150H936C948 112 976 112 988 150H1440',
    sign: '',
  },
  // A price line over its volume bars.
  'ai-in-banking': {
    line: GROUND,
    sign: range(12).map((i) => { const x = 492 + i * 40, h = [18, 28, 22, 38, 32, 50, 42, 60, 52, 72, 62, 82][i]; return `M${x} 150V${150 - h}H${x + 22}V150` }).join('')
      + 'M480 112L532 92L572 102L632 62L684 78L748 36L800 54L872 18L960 26',
  },
  // An umbrella held over three people.
  'ai-in-insurance': {
    line: GROUND,
    sign: 'M590 100C590 50 648 20 720 20S850 50 850 100M590 100C602 86 621 86 633 100C645 86 665 86 677 100C689 86 708 86 720 100C732 86 751 86 763 100C775 86 795 86 807 100C819 86 838 86 850 100M677 100C680 62 700 34 720 20C740 34 760 62 763 100M720 20V8M720 100V150'
      + [[634, 118, 7], [676, 126, 5], [764, 118, 7], [806, 126, 5]].map(([x, y, r]) => circle(x, y, r) + `M${x - r - 4} 150C${x - r - 4} ${y + r + 4} ${x + r + 4} ${y + r + 4} ${x + r + 4} 150`).join(''),
  },
  // A crop growing row by row.
  'ai-in-agriculture': {
    line: GROUND,
    sign: range(9).map((i) => sprout(500 + i * 55, [20, 30, 42, 54, 66, 78, 90, 102, 112][i])).join(''),
  },
  // A factory roof and a gear.
  'ai-in-manufacturing': {
    line: 'M0 150H490V88L552 50V88L614 50V88L676 50V88H712V22H740V88H772V150H1440',
    sign: 'M520 150V116H552V150M584 116H616V138H584ZM648 116H680V138H648Z' + gear(884, 100, 38, 10) + 'M712 34H740',
  },
  // An open book.
  'ai-in-education': {
    line: 'M0 150H570V44C632 30 690 36 720 60C750 36 808 30 870 44V150H1440',
    sign: 'M570 150C632 138 690 142 720 164C750 142 808 138 870 150M720 60V164M594 66C634 58 670 62 698 74M594 90C634 82 670 86 698 98M594 114C634 106 670 110 698 122M846 66C806 58 770 62 742 74M846 90C806 82 770 86 742 98M846 114C806 106 770 110 742 122',
  },
  // A public building on its steps.
  'ai-in-governance': {
    line: 'M0 150H520V138H540V126H560V62L720 14L880 62V126H900V138H920V150H1440',
    sign: 'M560 62H880M560 76H880M560 126H880M540 138H900' + range(6).map((i) => `M${586 + i * 50} 126V76M${602 + i * 50} 126V76`).join(''),
  },
  // People side by side, hand in hand.
  'ai-for-social-good': {
    line: 'M0 150H470C486 150 490 98 512 98' + range(5).map((i) => { const x = 512 + i * 84; return `H${x + 0}C${x + 22} 98 ${x + 26} 120 ${x + 42} 120S${x + 62} 98 ${x + 84} 98` }).join('') + 'C954 98 958 150 974 150H1440',
    sign: range(6).map((i) => { const x = 512 + i * 84; return circle(x, i % 2 ? 72 : 66, 13) + `M${x - 14} 150L${x - 9} 104M${x + 14} 150L${x + 9} 104` }).join(''),
  },
  // A tower and its signal.
  'ai-in-telecom': {
    line: 'M0 150H480C500 150 500 128 516 128S532 150 552 150S572 116 588 116S604 150 626 150H686L720 44L754 150H814C836 150 836 116 852 116S868 150 888 150S908 128 924 128S940 150 960 150H1440',
    sign: 'M697 116H743M707 84H733M686 150L743 116L707 84M754 150L697 116L733 84' + circle(720, 40, 5)
      + [18, 32, 46].map((r) => { const d = r1(r * 0.76); return `M${r1(720 + r * 0.72)} ${r1(40 - d + r * 0.06)}A${r} ${r} 0 0 1 ${r1(720 + r * 0.72)} ${r1(40 + d - r * 0.06)}M${r1(720 - r * 0.72)} ${r1(40 - d + r * 0.06)}A${r} ${r} 0 0 0 ${r1(720 - r * 0.72)} ${r1(40 + d - r * 0.06)}` }).join(''),
  },
  // A soundtrack around a play button.
  'ai-in-media': {
    line: GROUND,
    sign: range(32).map((i) => { const x = 486 + i * 15.1; if (x > 668 && x < 772) return ''; const h = 8 + Math.abs(Math.sin(i * 0.9) * 26 + Math.sin(i * 0.37) * 22); return `M${r1(x)} ${r1(82 - h)}V${r1(82 + h)}` }).join('') + circle(720, 82, 42) + 'M707 62L742 82L707 102Z',
  },
  // A parcel, a bag and its bar code.
  'ai-in-retail': {
    line: GROUND,
    sign: 'M506 150V88H598V150M536 88V114H568V88M650 150V62H790V150M684 76V50A36 36 0 0 1 756 50V76'
      + [0, 8, 14, 26, 32, 44, 50, 62, 74, 80, 92, 98].map((d, i) => `M${842 + d} ${i % 3 === 0 ? 62 : 70}V${i % 3 === 0 ? 138 : 130}`).join(''),
  },
  // Wind turbines and the sun.
  'ai-in-energy': {
    line: GROUND,
    sign: turbine(560, 76, 46, -76) + turbine(700, 58, 54, -40) + 'M790 150A56 56 0 0 1 902 150' + range(7).map((i) => { const a = Math.PI + (i * Math.PI) / 6; return `M${r1(846 + Math.cos(a) * 70)} ${r1(150 + Math.sin(a) * 70)}L${r1(846 + Math.cos(a) * 88)} ${r1(150 + Math.sin(a) * 88)}` }).join(''),
  },
  // A lorry on its way to the pin.
  'ai-in-transport-and-logistics': {
    line: GROUND,
    sign: 'M506 134V54H668V134M668 78H716L744 108V134H736M506 134H524M556 134H686M684 90H710L728 110H684Z' + circle(540, 134, 16) + circle(702, 134, 16) + circle(540, 134, 5) + circle(702, 134, 5)
      + 'M530 72H640M890 150C864 112 850 94 850 70A40 40 0 0 1 930 70C930 94 916 112 890 150Z' + circle(890, 70, 14),
  },
  // A radar sweep.
  'ai-in-defence': {
    line: GROUND,
    sign: [44, 88, 132].map((r) => `M${720 - r} 150A${r} ${r} 0 0 1 ${720 + r} 150`).join('') + 'M720 150L806 50M720 150V18' + circle(770, 74, 6) + circle(652, 92, 6) + circle(690, 116, 4) + 'M588 150V138M852 150V138',
  },
  // A skyline and a cable bridge.
  'ai-in-smart-cities': {
    line: 'M0 150H486V104H526V70H562V104H584V40H602V22H612V40H632V104H660V82H704V54H724V150H1440',
    sign: 'M540 84H548M540 98H548M596 58H604M612 58H620M596 74H604M612 74H620M596 90H604M612 90H620M674 98H690M674 112H690M674 126H690M842 150V30M830 150V52M854 150V52M842 40L748 128M842 58L772 128M842 76L796 128M842 40L936 128M842 58L912 128M842 76L888 128M736 128H950',
  },
  // A planet, its ring and a satellite.
  'ai-in-science-and-space': {
    line: GROUND,
    sign: circle(720, 82, 42) + 'M601 114A123 30 -15 1 0 839 50A123 30 -15 1 0 601 114M530 48V64M522 56H538M902 104V118M895 111H909M592 28V38M587 33H597M868 22V34M862 28H874' + circle(839, 50, 7) + 'M826 40L816 30M852 60L862 70',
  },
  // Server racks under a cloud.
  'ai-infrastructure-and-cloud': {
    line: GROUND,
    sign: 'M656 104C614 104 606 60 646 54C650 14 712 6 734 38C768 22 804 42 800 72C834 76 832 104 806 104Z'
      + [506, 826].map((x) => `M${x} 150V72H${x + 108}V150M${x} 98H${x + 108}M${x} 124H${x + 108}M${x + 14} 85H${x + 22}M${x + 14} 111H${x + 22}M${x + 14} 137H${x + 22}M${x + 60} 85H${x + 94}M${x + 60} 111H${x + 94}M${x + 60} 137H${x + 94}`).join('')
      + 'M690 104V128H614M770 104V128H826M730 104V150',
  },
  // A globe with a link to two cities.
  'ai-in-gccs': {
    line: GROUND,
    sign: circle(720, 82, 66) + 'M720 16C684 40 684 124 720 148C756 124 756 40 720 16M720 16V148M654 82H786M665 46C700 56 740 56 775 46M665 118C700 108 740 108 775 118M520 138C540 78 596 52 652 66M920 138C900 78 844 52 788 66' + circle(520, 144, 6) + circle(920, 144, 6) + circle(658, 68, 5) + circle(782, 68, 5),
  },
  // A shield with a keyhole, wired in.
  'ai-in-cybersecurity': {
    line: GROUND,
    sign: 'M720 12C748 32 776 40 808 40V84C808 120 770 142 720 156C670 142 632 120 632 84V40C664 40 692 32 720 12Z' + circle(720, 74, 13) + 'M713 86L706 116H734L727 86M632 70H586L562 94H520M632 96H604L588 116H556M808 70H854L878 94H920M808 96H836L852 116H884' + circle(513, 94, 7) + circle(549, 116, 7) + circle(927, 94, 7) + circle(891, 116, 7),
  },
  // The headline of Hindi writing: क ख ग, the first letters a child learns, hang from it.
  'sovereign-ai': {
    line: 'M0 150H440C486 150 474 40 520 40H920C966 40 954 150 1000 150H1440',
    sign: 'M598 40V146M598 92C586 70 552 70 552 96C552 122 586 122 598 96C610 70 648 72 646 98C645 110 638 118 628 124M694 40C710 52 712 84 692 92C682 96 674 92 670 84M686 94C696 120 720 146 764 144M764 40V146M764 84C752 68 724 72 724 90C724 108 752 112 764 96M816 40V104C816 122 794 122 794 106M864 40V146',
  },
  // A robot arm picking up a part.
  'ai-in-robotics': {
    line: GROUND,
    sign: 'M596 150V134H684V150M626 134V118H654V134' + circle(640, 104, 14) + 'M630 93L682 36M651 114L704 56' + circle(696, 42, 14) + 'M706 32L812 62M700 56L804 86' + circle(812, 74, 12) + 'M812 86V98M796 98H828M796 98V114M828 98V114M790 150V122H834V150M866 150V122H910V150',
  },
  // One request, three agents at work, one answer.
  'generative-ai': {
    line: 'M0 150H480C560 150 560 86 640 86H800C880 86 880 150 960 150H1440',
    sign: 'M480 150C560 150 560 22 640 22H800C880 22 880 150 960 150M480 150H960' + circle(720, 22, 12) + circle(720, 86, 12) + circle(720, 150, 12) + circle(640, 22, 5) + circle(800, 22, 5) + circle(640, 86, 5) + circle(800, 86, 5) + circle(640, 150, 5) + circle(800, 150, 5),
  },
  // /sectors: five of the signs in a row: a heartbeat, a crop, bars, a public building, a turbine.
  'sectors': {
    line: 'M0 150H484L494 160L510 62L528 184L540 150H1440',
    sign: sprout(592, 84) + sprout(626, 60)
      + [[668, 34], [692, 56], [716, 80]].map(([x, h]) => `M${x} 150V${150 - h}H${x + 16}V150`).join('')
      + 'M768 150V88M792 150V88M816 150V88M840 150V88M758 88H850M762 76L804 50L846 76Z' + turbine(908, 66, 42, -90),
  },
  // /host-a-panel: five people at one table, and the question between them.
  'host-a-panel': {
    line: GROUND,
    sign: 'M516 150V122H924V150'
      + [560, 640, 720, 800, 880].map((x) => circle(x, 78, 13) + `M${x - 26} 122C${x - 26} 96 ${x + 26} 96 ${x + 26} 122`).join('')
      + 'M664 6H776C784 6 788 10 788 18V34C788 42 784 46 776 46H730L720 58L710 46H664C656 46 652 42 652 34V18C652 10 656 6 664 6ZM676 20H764M676 32H740',
  },
}
