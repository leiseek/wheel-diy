# Refitial 方向盘定制器

提供 8 款方向盘的材质预览、商品主图试配和 WooCommerce 商品页插件。

- [离线定制器](refitial-customizer-standalone/index.html)和[主图试配工具](refitial-customizer-standalone/photo-check.html)可在本地直接用浏览器打开。
- [安装及新品接入说明](refitial-customizer-standalone/README.md)
- [提示词合集](Refitial-提示词合集.txt)和[素材来源](refitial-customizer-standalone/素材与提示词.md)

## 构建和打包

在项目根目录运行以下命令。构建会生成离线页面和插件运行脚本。更换原始 PNG 后可运行 `npm run build:images --prefix src` 重新生成 WebP。

```sh
npm ci --prefix src
npm run build --prefix src
(cd wp && zip -r ../refitial-preview-wp.zip refitial-preview -x '*/.DS_Store')
```

将生成的 `refitial-preview-wp.zip` 上传至测试站的 WordPress 插件安装页。插件依赖 Refitial 现有的 WooCommerce 商品页定制器。

## 本地测试

需要 Node.js 24.18 或更新版本及 Chrome。从项目根目录运行以下命令。

```sh
npm ci --prefix .qa
npm test --prefix .qa
```
