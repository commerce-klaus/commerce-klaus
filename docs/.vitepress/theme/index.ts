import { inBrowser } from "vitepress"
import { withBlogTheme } from "vitepress-plugin-blog"
import DefaultTheme from "vitepress/theme"

import ArchitectureCards from "./ArchitectureCards.vue"
import { archivedBlogRedirect, currentDocsVersionId, type VersionedTheme } from "./doc-versioning"
import FeaturedArticle from "./FeaturedArticle.vue"
import Layout from "./Layout.vue"
import PackageCards from "./PackageCards.vue"
import ProjectGraphDiagram from "./ProjectGraphDiagram.vue"
import VersionSwitcher from "./VersionSwitcher.vue"
import "./style.d.ts"
import "vitepress-plugin-blog/style.css"

import "./style.css"

export default withBlogTheme({
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router, siteData }) {
    app.component("ArchitectureCards", ArchitectureCards)
    app.component("FeaturedArticle", FeaturedArticle)
    app.component("PackageCards", PackageCards)
    app.component("ProjectGraphDiagram", ProjectGraphDiagram)
    app.component("VersionSwitcher", VersionSwitcher)

    const versioning = (siteData.value.themeConfig as VersionedTheme).docVersioning
    const current = versioning.versions.find((version) => version.id === currentDocsVersionId)
    const archive = versioning.versions.find((version) => version.id === versioning.currentId)
    if (inBrowser && current && archive && archive.id !== currentDocsVersionId) {
      const previous = router.onBeforeRouteChange
      router.onBeforeRouteChange = async (href) => {
        if ((await previous?.(href)) === false) return false
        const destination = archivedBlogRedirect(href, archive.base, current)
        if (destination) {
          window.location.assign(destination)
          return false
        }
      }
    }
  },
})
