/* 演示脚本：f(x)=x²−3x 的极小值。
   beat schema 与 dsh-geochat-narrated 插件一致：say / draw / focus / clearFocus / pause。 */
window.DEMO_BEATS = [
  { type: 'say', text: '今天求一道题：f(x)=x²−3x 的极小值在哪？', holdMs: 2400 },
  { type: 'draw', commands: ['f(x)=x^2-3x'], note: '画出函数' },
  { type: 'say', text: '先把抛物线画出来——开口向上，所以有极小值。', holdMs: 2600 },
  { type: 'pause', ms: 400 },
  { type: 'draw', commands: ['g(x)=Derivative(f)'], note: '求导' },
  { type: 'say', text: '求导：f′(x)=2x−3。', holdMs: 1800 },
  { type: 'focus', objects: ['g'], color: [0.91, 0.84, 0.58], lineWidth: 3, note: '高亮导数线' },
  { type: 'say', text: '导数等于零的地方，切线是水平的。', holdMs: 2200 },
  { type: 'draw', commands: ['x=1.5'], note: '竖线 x=1.5' },
  { type: 'draw', commands: ['P=Extremum(f)'], note: '极值点' },
  { type: 'say', text: '解 2x−3=0，得 x=1.5。代入原式：y=−2.25。', holdMs: 3200 },
  { type: 'focus', objects: ['P'], color: [0.97, 0.85, 0.58], pointSize: 9, note: '高亮极值点' },
  { type: 'draw', commands: ['Tangent(1.5, f)'], note: '水平切线' },
  { type: 'say', text: '极小值点，就是 (1.5, −2.25)。看金圈落下的位置。', holdMs: 3000 },
  { type: 'clearFocus', note: '恢复原色' },
  { type: 'say', text: '这就讲完了。每一步都是真的画出来的，不是预设动画。', holdMs: 2800 },
];

window.DEMO_TITLE = 'f(x)=x²−3x · 极小值';
