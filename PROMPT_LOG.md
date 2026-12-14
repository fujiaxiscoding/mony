# MONY Prompt Log

## Claude Design and initial website

> Note: The earlier part of this conversation was compressed into a summary. Where I no longer have a message's full wording, the visible part is kept and the rest is marked **Unknown (truncated)**. Deck and presentation-script messages are left out, as requested.

### Prompt 01
> Long creative brief: "Museum of Things We Couldn't Save… Revised Art Direction… The Met…" (sent with five images, including a Met cover). Remainder: **Unknown (truncated)**

Outcome: Built the first version of the mobile-first immersive museum, set in NYC in 2140, as a Claude Design canvas. "THE MET" branding and impersonation of The Met were declined; an original museum identity was used instead.
Files or evidence: Design canvas `dbc41b20-d15a-4919-a85b-f5160fb57938` (`project/Main.dc.html` and exhibit artboards)

### Prompt 02
> 换成这些 THE MET Early 21st-Century New York 01 — Employee Access Badge… Remainder: **Unknown (truncated)** (sent with four new images)

Outcome: Replaced the four objects' images and text. Met branding was again left out. (The message's "换成这些" means "replace with these".)
Files or evidence: `project/Exhibit-Badge.dc.html`, `Exhibit-Token.dc.html` (receipt), `Exhibit-Ticket.dc.html` (fun card), `Exhibit-MetroCard.dc.html`

### Prompt 03
> 放到第一页那个2140之后背后重新设计一下 这个图片不用占全部 攻门后暗暗的一层这样

Outcome: Redesigned the home page. The Lower Manhattan photo was cropped and placed as a dim layer inside the arch behind "2140", rather than full-bleed.
Files or evidence: `project/Main.dc.html`; cropped image asset

### Prompt 04
> 这个扣一下图替换掉所有nuseum of things we counld save 我们这个museum叫这个名字

Outcome: Cut out the logo the user supplied (then NYM / New York Museum) and replaced every "Museum of Things We Couldn't Save" with it. This name was later superseded by MONY (Prompt 06).
Files or evidence: logo assets; all canvas artboards

### Prompt 05
> 去掉所有sound 的东西 我们没有sound

Outcome: Removed all sound UI and sound references.
Files or evidence: Canvas artboards

### Prompt 06
> 改了！叫museum of new york MONY

Outcome: Renamed the museum to MONY — Museum of New York and swapped in the new MONY logo, cut out in ivory and dark versions.
Files or evidence: Canvas title "MONY — Museum of New York"; logo assets

### Prompt 07
> 为什么我一点击想要改文字就消失了 这个动画做的

Outcome: Text vanished when clicked for editing because the `.rise` entrance animation started at `opacity:0`. Changed it to `animation … backwards`, so text stays visible while being edited.
Files or evidence: Canvas styles

### Prompt 08
> 用这个风格的layout 参考色彩冲突

Outcome: Restyled the site after the "TA Archive" references: a black background with ivory cards and colour contrast. One mistake was made and fixed: the restyle re-added the line "Every object has a written description.", which the user had deleted. It was removed again in the next publish.
Files or evidence: All artboards; palette `#000`/`#0B0A09`, ivory `#EEE8DF`, muted `#A9A39A`, card `#EEEDEB`, ink `#16130F`

### Prompt 09
> 参考font also

Outcome: Matched the reference typography with Spectral for all text.
Files or evidence: Canvas styles

### Prompt 10
> 改文字 Employee Access Badge, 2019 / Description… Curator's Note… Remainder: **Unknown (truncated)**

Outcome: Replaced each object's Description and Curator's Note with the user's text.
Files or evidence: Four exhibit artboards

### Prompt 11
> evidence改成curator's notes了

Outcome: Replaced the Evidence section with the Curator's Note section. The Evidence Room was removed.
Files or evidence: Exhibit artboards

### Prompt 12
> @excerpt '2140 年、这座博物馆和展签都是虚构的'。 不保留

Outcome: Removed the fiction disclaimer ("2140, this museum and its labels are fiction") and the fiction tags, as the user chose. Exact original wording: **Unknown**; reconstructed from the summary.
Files or evidence: Canvas artboards

### Prompt 13 (artifact comment)
> 换一个和logo更贴合的字体

Outcome: Added Bodoni Moda for the "Museum of New York" tagline under the logo, to match the logo. All other text stays in Spectral.
Files or evidence: Canvas styles

### Prompt 14
> 整个给我一个cursor的handoff workable mobile experience (responsive also ) 要deploy到github并且最后还要QR code

Outcome: Converted the canvas into a responsive static site with Cursor handoff docs and QR codes. Checked it with Playwright and sent it as a zip.
Files or evidence: `index.html`, `01/`–`04/`, `assets/`, `qr/`, `tools/make_qr.py`, `README.md`, `AGENTS.md`, `.cursor/rules/mony.mdc`

### Prompt 15
> New repo (Recommended)

Outcome: Picked from a choice card; approved pushing to a new GitHub repository.
Files or evidence: —

### Prompt 16
> Created — push it

Outcome: The first push attempt failed: the GitHub CLI token was invalid and the Claude GitHub app had no access to the repo. Gave the user setup instructions.
Files or evidence: —

### Prompt 17
> 等一下 要我干啥？

Outcome: Explained in plain steps what the user needed to do to grant repository access.
Files or evidence: —

### Prompt 18
> https://github.com/fujiaxiscoding/mony.git

Outcome: Attached the repo URL and prepared the push.
Files or evidence: github.com/fujiaxiscoding/mony

### Prompt 19
> 好了

Outcome: Access was granted. The site was pushed to `main`, and `git ls-remote` confirmed the remote matched local HEAD.
Files or evidence: github.com/fujiaxiscoding/mony (branch `main`); commit hash **Unknown**

> Note: Some edits were made outside this chat, by the user in the page or by the in-page Claude assistant. These include fixing the year to 2026, "MONY 2140 Presents", removing "(Enter)", adding the preface with a drop cap, editing the About text, and tightening spacing. Their exact prompts are **Unknown**.


## Codex and the immersive installation

### Prompt 20 — Original installation brief

The following is a condensed record of the long initial brief.

> # MONY — 沉浸式数字艺术装置开发
>
> 请先检查我的整个项目代码和现有设计，保留所有已经完成的页面，不要重新设计 MONY 网站。
>
> 只有当观众主动按住屏幕、愿意停留时，过去的城市才会短暂出现。松开以后，它重新沉入水中。
>
> 请现在开始检查仓库并构建第一个实际可运行的版本。优先保证整体视觉品质和核心交互，不要用大量普通 UI 组件代替艺术作品。然后你上网找一下这些东西现实当中长啥样，最好还原（citi大楼、那个greenpoint的洗衣店，subway可以挑一个站比如Ferry，然后摩天轮也是coney 那个

Outcome: Added a standalone installation to the existing static site. Built a miniature city with a reversible hold interaction, optional sound, and four environments based on the collection. The first implementation used a shared base and synthesized ambience.

### Prompt 21
> 你这个做的很好，接下来，让它变得更风格化，光影更真实（添加texture）然后外框这个不要像关在水里一样，更流动一些，潮汐那种。总之update！学这个。外框的这种小光也加上 增加texture。小光可以拼成New York 2026 分散着

Outcome: Added an undulating rim, surface texture, and points of light that gather into “New York 2026” and disperse again. The screenshot is recorded in the chat attachment.

### Prompt 22
> 然后其实这四个建筑不应该站在一起，应该是有点碎片化的飘在里面（当水满着的时候）然后水降下去再变成在地上 但是不要弄成一排！你现在这个个方面都很假。我觉得只做到了30%剩下70%你得自己补全啊。这个太没有texture了然后那个水下降也很假。声音也很单薄只有火车，但是办公和游乐场小孩的声音还有洗衣机运转的都没有。你给我先出一个upgrade plan我通过之后你再做

Outcome: Drafted a three-round upgrade plan covering composition and motion, water and materials, and location-specific sound.

### Prompt 23
> https://www.siteofsites.co/websites/headless-horse texture参考

Outcome: Added the visual reference to the plan and chose Susan Laundromat as the first test of wet tile, steel, and glass under grazing light.

### Prompt 24
> 可以你先开始第一轮吧

Outcome: Split the miniature into four independent pieces with staggered landing points, motion, and contact shadows. Added the laundromat material study.

### Prompt 25
> 继续下一轮 最好这个边框和流动 不要太生硬 一切都要更fluid可以动

Outcome: Added WebGL refraction, moving edge highlights, ripples that respond to interaction, wet surfaces, and shallow puddle reflections. Retained a Canvas fallback.

### Prompt 26
> next

Outcome: Added CC0 field recordings of a keyboard, washing machine, children near a Central Park playground, and a New York subway. The recordings are bundled with credits and mixed according to tide progress.

### Prompt 27
> ok 你觉得这个放在网站哪里 给我写一小段文字解释 然后网站里就写一个immersive art installation 的展区

Outcome: Labeled the installation entrance and initially placed it after the four artifacts. Explained the placement in chat. Prompt 28 superseded the placement.

### Prompt 28
> 把这个截图放在一开始要不然太单薄了 我觉得要放在artifact之前 然后这个你给我写一个非常artist statement的东西 三句话

Outcome: Moved the section before the collection, cropped the supplied screenshot into a clickable preview, and drafted a three-sentence artist statement. Prompt 29 superseded the statement.

### Prompt 29
> hold to remember 有点太土了 怎么改一下 给我选项 先不要把statement放上去

Outcome: Removed the statement and proposed alternatives. The existing title stayed in use pending selection.

### Prompt 30
> 就首先我们这是从2140年看纽约

Outcome: Proposed titles that frame the city as material being examined in 2140. One option was *An Ordinary Day, c. 2026*.

### Prompt 31
> ok 博物馆介绍呢 这个也得些artist 名字然后媒介什么的 （哦可以提 这是21世纪早期 codex vibe coding hhh artist用这个模拟当时人们做艺术的方式

Outcome: The user selected *An Ordinary Day, c. 2026* through an annotation. Started checking the artist credit and stopped when asked.

### Prompt 32
> 等一下

Outcome: Paused before editing the site.

### Prompt 33
> 你先给我文字

Outcome: Submitted the wall-label copy for review, including Jiaxi Fu, the medium, and the historical framing of Codex and vibe coding.

### Prompt 34
> 可以改吧 然后首页不现实那个介绍 点进去才有媒介什么的 弄完直接push

Outcome: Applied the title across the site. Kept the homepage entrance concise and put the medium, artist, and copy in the installation’s expandable “About the work” label. Pushed to GitHub main in commit `52d636a`.

### Prompt 35
> - "Create a PROMPT_LOG.md file and after every prompt I give you, update that file with the prompt text and a brief explanation of what we achieved."
> - "Create a FEATURES.md file. Every time we finish a component, update that file with a checkmark and a brief description of how it works."
> - When you are done : "Based on all our work, generate a professional README.md. Include a 'Getting Started' section that includes a full feature list, and a summary of the project and keep updating it as we build out the game application." 这个是提交作业的要求 但是我还有在其他的对话里的 您不能给我发一个东西 然后我给claude发过去 让他给我然后我们整合到一起

Outcome: Supplied a handoff prompt requesting verbatim available prompts, verified features, and README evidence from other chats.

### Prompt 36 — Attached Claude handoff

The user supplied a handoff with 19 entries, a feature inventory, and source notes. Its prompt entries appear in the first section of this log.

Outcome: Read the handoff and checked the repository for exhibit titles, routes, and commit IDs.

### Prompt 37
> 还没弄完稍等

Outcome: Paused documentation until the user confirmed readiness.

### Prompt 38
> 好了弄好了

Outcome: Consolidated the supplied Claude handoff and the Codex installation work. Created the prompt log and feature inventory and updated the README with setup, routes, features, controls, and credits.

### Prompt 39
> 手机按不下去 直接选中了

The attached iPhone screenshot showed a native selection overlay.

> 而且特别糊

Outcome: Canceled native mobile touch selection on the artwork, handled touch release and cancel, and increased the canvas pixel density on high-resolution displays. Checked the module syntax and push result. Physical iPhone retesting remains pending.

### Prompt 40
> 会选中放大

Outcome: Confirmed the previous release was on GitHub Pages. Extended the Safari selection and callout guards across the installation page because the selection was anchoring to the sound control. Kept native page zoom available.

### Prompt 41
> 能不能做一个 让大家把手机放横屏最佳观看 然后这个就流到横屏？（能detect手机角度吗？一起流动？）

Outcome: Added a portrait viewing hint and a landscape layout with the scene and instructions side by side. Orientation changes animate the existing canvas without restarting the tide, subject to the reduced-motion preference.

### Prompt 42
> 太小了 全屏 那个字 换一个突出的字体或者换个颜色 然后sound on for best experience放在一起

Outcome: Replaced the narrow landscape layout with a full-viewport scene. Restyled the title as bold pale-teal type and grouped the hold and sound controls at the bottom.

### Prompt 43
> 字体太丑了啊 改回去啊！ 不要进度条！！这个还是会挡住！！再改 sound提示就行不要改的可以触及

Outcome: Restored the original serif styling, removed the indicator, placed the controls below the canvas, and kept the sound toggle separate from the listening suggestion.

### Prompt 44
> 现在这个水能不能一开始 更模糊一点 然后才慢慢看清里面东西

Outcome: Added depth-dependent sediment blur and haze, with clarity increasing before the tide has moved far. The effect reverses as the tide returns and has a Canvas fallback.

### Prompt 45
> sound on for best experience 放在turn phone前面

Outcome: Placed the sound recommendation above the orientation hint in portrait view and kept the sound toggle in its existing location.

### Prompt 46
> 你这个根本不是水浑浊的感觉 不是这样散射的

Outcome: Replaced screen-space blur with depth-dependent color attenuation and backscatter through moving concentrations of suspended sediment. Updated the Canvas fallback with a depth gradient.
