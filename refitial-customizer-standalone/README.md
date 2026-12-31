# Refitial 方向盘定制器

## 新商品如何用主图试配

**先试一张图。** 双击同目录的 `photo-check.html`，选择或拖入 JPG、PNG、WebP。三张样图分别演示模板匹配、主图试色与无法判定。可以对比原图、红色打孔皮、黑色细纹皮和蓝色绒面。这个独立文件在浏览器本地处理图片，不联网上传，不写入商品。它只测试图片，WooCommerce 上还会优先读取商品已有的模板设置和 SKU。

**在测试站安装插件后**，在 WooCommerce 经典商品编辑器的「商品数据 → 常规 → Wheel preview」保留 Auto。设置特色图片，也就是商品主图。更换图片后等检测结果，再保存商品。如果页面未刷新检测结果，先保存草稿，重新打开商品编辑页。

| 看到的结果 | 怎么做 | 客户看到什么 |
| --- | --- | --- |
| SKU 匹配或主图匹配 | 核对模板车型和轮辐，保持 Auto | 已有整盘模板的定制预览 |
| 新款试配 | 检查红色区域是否只覆盖左右握把，确认按键、中盖和屏幕正确。点击「使用这张主图预览握把」并保存 | 在商品主图上试握把颜色和材质，其他部位沿用原照片 |
| 无法判定或照片不完整 | 换装配完成的正面图，或手动选择已确认相同的模板 | 保留主题原预览 |

只复用了旧商品名称或文件名不会触发匹配。Auto 在 SKU 未命中时比较图片内容，适用于登记过的主图和它们的缩放、轻微裁切、加白边或曝光调整版本。重新拍摄的同款、不同年款和外形相似的方向盘都可能需要确认。复制旧商品时检查是否沿用了旧 SKU 或手动模板。

主图试色适合深色握把、浅色或透明背景、摆正且带按键和中盖的装配照。建议宽高至少 1000 像素，四周留白。自动估计两侧握把边缘，试色可能没有对齐实际拼缝。裸骨架、背面、斜拍或遮挡图通常需要换图。照片不会自动补出未拍到的按钮或生成可编辑的屏幕、中盖、车线和碳纤分区。原商品页仍可提交这些选项。若需要全部联动，请校准整盘模板。

主图试色确认绑定媒体库附件 ID。换另一张附件后需重新确认。使用第三方工具原地覆盖文件、保留相同附件 ID 时，请手动复核。图片分析在访问者的浏览器中完成，使用网站的主图和插件素材，无外部识别 API。跨域 CDN 需允许读取图片像素。

## 体验完整定制器

解压离线包，双击 `index.html`。这个文件可独立使用，图片均已内嵌。建议用新版 Chrome、Safari 或 Edge 打开。离线版中的价格用于演示，购物车按钮只展示本地配置，不会提交订单。

1. 用 **Model** 切换 8 款方向盘。可先对比 Mercedes W205 的双辐、Ford Focus 的按键和灯带、Tesla Model Y 的方盘。每款分别记住本次打开页面后选择的选项。
2. 在整盘视图点击左或右轮辐上的按键，放大对应一侧。再点画面或 **Full view** 返回。按键只用于展示装车外观，查看细节不会产生新的订单选项。
3. 点 **Grip**，切换 Alcantara、打孔皮和光面皮。放大后可以拖动查看孔缘、绒面、缝线和拇指位。
4. 点 **Top** 查看碳纤维或屏幕。碳纤款支持亮光和哑光。带显示模块的款式保留灯带和屏幕，隐藏回正标选项。
5. 点 **Cover** 查看中盖。可单独选 Nappa、Alcantara、缝线和 R 标。R 标是演示用徽记。
6. 右上角可以放大或保存透明 PNG，整盘图为 2508 × 2508 像素。**Review build** 汇总当前配置，**Reset** 重置当前车型的选项。

## 已适配的商品

根据 2026-12-30 的 [商店页面](https://refitial.com/shop/) 和 [WooCommerce 公开目录](https://refitial.com/wp-json/wc/store/v1/products?per_page=100&page=1) 整理。英语、德语和法语共 24 条记录，按 SKU 合并为 8 款。商品 ID 仅列英语版用于核查。

| 商品 | SKU | 商品 ID | 参考图 ID | 预览结构 |
| --- | --- | --- | --- | --- |
| [BMW E46](https://refitial.com/product/bmw-e46-carbon-fiber-steering-wheel/) | REF-OHC-03001 | 96 | 89 | 弧形双列音响键和巡航键、独立下辐 |
| [Mercedes W205](https://refitial.com/product/mercedes-w205-carbon-fiber-steering-wheel/) | REF-OHC-20502 | 160 | 155 | 两侧六键面板、下方留空 |
| [VW Golf GTI MK7](https://refitial.com/product/vw-golf-mk7-carbon-fiber-led-steering-wheel/) | REF-OHC-07003 | 173 | 163 | 方向键与音量条、镂空下辐、顶部 LED |
| [Audi A5 / RS5](https://refitial.com/product/audi-a5-rs5-carbon-fiber-led-steering-wheel/) | REF-OHC-12004 | 180 | 177 | 横向滚轮、碳纤下辐、数字显示和灯带 |
| [Ford Focus ST / RS](https://refitial.com/product/ford-focus-carbon-fiber-led-steering-wheel/) | REF-OHC-81006 | 193 | 188 | 多功能按键、蓝色饰边、异形中盖和灯带 |
| [BMW E90](https://refitial.com/product/bmw-e90-heated-leather-steering-wheel/) | REF-OHC-90007 | 205 | 196 | 圆盘、多功能按键和拨片 |
| [Mazda MX-5 Miata](https://refitial.com/product/mazda-mx-5-miata-leather-steering-wheel/) | REF-OHC-05008 | 252 | 262 | 左侧音响与电话键、右侧巡航、镂空下辐 |
| [Tesla Model Y](https://refitial.com/product/tesla-model-y-heated-square-steering-wheel/) | REF-T9-03001 | 73 | 75 | 方盘、左右滚轮、窄中盖 |

**如何理解按键示意**

Focus 与 E90 保留各自装配底图上的按键。其余 6 款用独立的按键图层补全装车效果。布局根据对应车型的参考资料绘制，可能因年份、选装包或原车版本而异。Model Y 的商品说明写明需要移用原车滚轮。具体是否随货、功能兼容性请按车型和实际供货清单确认。

各款采用独立正面底图与材质区域。原商品图有些只拍到了背面、安装孔或斜侧面。例如 E46 用安装面图推定正面，Audi 调整了透视，Tesla 使用图库里角度更正的第 2 张。用内置 image_gen 生成底图及材质，缺失的装配细节为示意，按钮、屏幕数据、标识、中盖和饰件请对照安装完成的实拍图复核。图片不能用来确认供货范围、装车兼容性或气囊配置。详见同目录的《素材与提示词》。

## 接入现有 WooCommerce 商品页

WordPress 插件包为单独的 `refitial-preview-wp.zip`。仅在含现有 Refitial 定制器的商品页加载，读取主题的选项和价格，替换原来的 SVG 预览区域。它保留现有购买流程，不提供独立的购物车或订单后台。离线版的整页界面、车型选择器和下载按钮仅用于演示。

1. 在测试站的 WordPress 后台进入「插件 → 安装插件 → 上传插件」，上传插件包，启用 **Refitial Wheel Preview**。保留主题中的原定制器，清除页面缓存。
2. 现有 SKU 加载一张方向盘底图和三张共用材质图。新 SKU 的 Auto 模式读取主图做比对，已确认的主图握把模式只加载主图和共用材质图。页面缺少原组件或图片读取失败时保留原预览。
3. 手动选择模板、已确认的主图试色或禁用设置优先于 Auto。自动匹配顺序为已登记的商品 SKU、已登记的图像内容。浏览器使用 WordPress 提供的 [附件图片地址](https://developer.wordpress.org/reference/functions/wp_get_attachment_image_url/)。
4. 跨语言商品共享 SKU 即可自动匹配。手动设置保存在单个商品的 `refitial_preview_model` 字段，翻译商品请按需分别设置或同步。变体单独换结构、快速查看弹窗和其他主题未做适配。
5. 单个商品选择 **Use original preview** 可恢复原预览。停用插件并清缓存可整体恢复。手动选择的模板字段会保留。

### 上线前核对

- 目前 8 款商品的原表单都预选 Round 和 Alcantara。插件按已选圆底或平底绘制，Model Y 始终使用方盘。离线版按商品图选取初始造型。请为每款设置实际可选形状及默认值。
- 带屏款不覆盖回正标，全皮款不叠加碳纤。插件只控制画面，原表单仍可能提交这些选择。请在现有定制器中同步限制对应选项和服务端校验。
- 现有商品页把徽记与中盖材质放在同一单选组。选带标或无标时预览默认使用细纹皮，选材质时显示无标。离线版已拆分两组。线上如需同时选，在原定制器中另设 `airbag-logo`、保留 `airbag-cover`，并同步订单字段。插件已兼容两组。
- E90 和 Model Y 的商品标题包含 Heated。离线演示假定标配加热，现有表单依然列出加热加价 120 美元，插件不改动这笔费用。请在正式销售前核准是否标配。
- 1.2.0 重写了材质渲染，目前只在模拟页面环境里检查过 8 款的画面、价格、字段和失败回退，还没有在 Chrome 和手机上运行回归测试。上线前请先运行 `npm test --prefix .qa`，并用手机打开离线页面确认画面和速度。
- 1.1.0 已用 Chrome 桌面及手机视口检查 8 款的连接、材质、价格和交互。利用本地保存的商品表单及主题脚本核对了预览切换、字段、原有加价和失败回退。PHP 使用模拟 WordPress/WooCommerce 钩子测试。尚未安装到真实商店或下单。建议用测试站复核每个语言的商品、购物车和订单明细。

## 新增全新结构

已有模板可在后台直接复用。若只需在原照片上试配握把，可以先走主图试色流程。需要整盘联动的新结构请制作一份新模板。优先使用方向盘摆正、无遮挡、拍到完整中盖与轮辐的正面图。握把用平整的近黑色皮面，只保留柔和的明暗。上下轮圈的碳纤由脚本绘制，底图在这里保持平整深色即可，不需要编织和高光。保留真实的接缝、饰条和屏幕边缘。底图生成提示词见根目录《Refitial-提示词合集》第 3 段。

开发包中先将透明正面底图保存到 `assets/models/<图号>.png`。在 `src/models.js` 复制相近条目，替换 SKU、商品信息与图号。所有路径基于 1254 × 1254 画布。用 `pad` 和可选 `form` 标定中盖，用 `grip`、`axis`、`seams` 标定握把与车线，再核对 `stripe`、`lower`、`display`、`carbon` 等配置。碳纤款的亮光和哑光编织都由脚本绘制，会盖住底图上的碳纤，因此 `lower` 要贴着金属饰条和中盖的边缘走，带屏款用 `lens` 描出左半边屏幕的外框，右半边自动镜像。在 `controls` 中填写左侧按键中心及宽高，右侧按中轴镜像定位。装配图自带按键的款式不填 `switches`。需要补齐按键时，在 `src/switches.js` 添加专属绘制函数，并将对应键名填入 `switches`。同步在 `wp/refitial-preview/refitial-preview.php` 的 `refitial_preview_models()` 登记名称和 SKU。要让其他 SKU 也能按同一张新主图匹配，请补充图片特征。

`src/config.js` 配置离线选项与加价，`src/models.js` 中的 price 是各款基础价。线上价格始终由原站管理。使用 Node.js 20.9 或更新版本，在开发项目根目录执行以下命令。

```sh
npm ci --prefix src
npm run build:images --prefix src
```

在开发包根目录执行 `npm ci --prefix .qa` 可安装回归测试依赖，需要 Node 24.18+ 与本机 Chrome。需要添加新的主图特征时，将新照片保存为 `.qa/shop/photos/<图号>.webp`，图号和 `src/models.js` 里的 id 对应。然后在根目录执行 `node .qa/test-photo-match.mjs --refresh`，检查正确和错误示例后重新构建。该脚本会重写 `src/photo-match.js` 中的图像特征列表，需保留旧图和已有映射。

仅改脚本时运行 `npm run build --prefix src`。构建会更新离线 HTML 和插件的 `assets/runtime.js`。将 `wp` 下的 `refitial-preview` 目录连同目录本身打包，替换测试站插件。校准后逐项检查颜色边缘、两侧连接、亮哑光、顶部屏幕与中盖轮廓。
