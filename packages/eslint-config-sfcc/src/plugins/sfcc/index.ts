import noAmbiguousEmpty from "./no-ambiguous-empty.js"
import noControllers from "./no-controllers.js"
import noCustomApiAdditionalProperties from "./no-custom-api-additional-properties.js"
import noCustomApiResponseMethods from "./no-custom-api-response-methods.js"
import noCustomApi from "./no-custom-api.js"
import noDsFiles from "./no-ds-files.js"
import noDwApi from "./no-dw-api.js"
import noE4xSyntax from "./no-e4x-syntax.js"
import noEmptyGlobal from "./no-empty-global.js"
import noForms from "./no-forms.js"
import noHooks from "./no-hooks.js"
import noIsmlRendering from "./no-isml-rendering.js"
import noPageDesigner from "./no-page-designer.js"
import noPipelineApi from "./no-pipeline-api.js"
import noPlatformGlobals from "./no-platform-globals.js"
import noProprietaryModuleSyntax from "./no-proprietary-module-syntax.js"
import noRhinoExtensions from "./no-rhino-extensions.js"
import noRhinoImportGlobals from "./no-rhino-import-globals.js"
import noServiceFramework from "./no-service-framework.js"
import noSfraServer from "./no-sfra-server.js"
import noStorefrontIsmlRendering from "./no-storefront-isml-rendering.js"
import noStringEquals from "./no-string-equals.js"
import noStringRaw from "./no-string-raw.js"
import noTemplateRendering from "./no-template-rendering.js"
import noTypeAnnotations from "./no-type-annotations.js"
import noUnavailableGlobals from "./no-unavailable-globals.js"
import noUnicodeCodepointEscapes from "./no-unicode-codepoint-escapes.js"
import noUnsupportedDestructuring from "./no-unsupported-destructuring.js"
import preferConst from "./prefer-const.js"
import preferExplicitEmptyCheck from "./prefer-explicit-empty-check.js"
import preferGeneratedCustomApiTypes from "./prefer-generated-custom-api-types.js"
import preferGeneratedHookTypes from "./prefer-generated-hook-types.js"
import preferGeneratedJobStepTypes from "./prefer-generated-job-step-types.js"
import preferNativeCollections from "./prefer-native-collections.js"
import preferTildeRequirePath from "./prefer-tilde-require-path.js"
import requireFileExtension from "./require-file-extension.js"
import rhinoConstCompat from "./rhino-const-compat.js"
import rhinoConstConflict from "./rhino-const-conflict.js"
import validCustomApiDirName from "./valid-custom-api-dir-name.js"
import validCustomApiExport from "./valid-custom-api-export.js"
import validHookExport from "./valid-hook-export.js"
import validJobStepExport from "./valid-job-step-export.js"
import validRequirePath from "./valid-require-path.js"
import validStepTypeDefinition from "./valid-step-type-definition.js"

const sfcc = {
  meta: {
    name: "sfcc",
  },
  rules: {
    "no-custom-api": noCustomApi,
    "no-custom-api-additional-properties": noCustomApiAdditionalProperties,
    "no-custom-api-response-methods": noCustomApiResponseMethods,
    "no-ambiguous-empty": noAmbiguousEmpty,
    "no-controllers": noControllers,
    "no-ds-files": noDsFiles,
    "no-dw-api": noDwApi,
    "no-empty-global": noEmptyGlobal,
    "no-e4x-syntax": noE4xSyntax,
    "no-forms": noForms,
    "no-hooks": noHooks,
    "no-isml-rendering": noIsmlRendering,
    "no-page-designer": noPageDesigner,
    "no-pipeline-api": noPipelineApi,
    "no-platform-globals": noPlatformGlobals,
    "no-proprietary-module-syntax": noProprietaryModuleSyntax,
    "no-rhino-extensions": noRhinoExtensions,
    "no-type-annotations": noTypeAnnotations,
    "no-unavailable-globals": noUnavailableGlobals,
    "no-unicode-codepoint-escapes": noUnicodeCodepointEscapes,
    "no-unsupported-destructuring": noUnsupportedDestructuring,
    "no-rhino-import-globals": noRhinoImportGlobals,
    "no-service-framework": noServiceFramework,
    "no-sfra-server": noSfraServer,
    "no-storefront-isml-rendering": noStorefrontIsmlRendering,
    "no-string-equals": noStringEquals,
    "no-string-raw": noStringRaw,
    "no-template-rendering": noTemplateRendering,
    "prefer-generated-custom-api-types": preferGeneratedCustomApiTypes,
    "prefer-generated-hook-types": preferGeneratedHookTypes,
    "prefer-generated-job-step-types": preferGeneratedJobStepTypes,
    "prefer-explicit-empty-check": preferExplicitEmptyCheck,
    "prefer-native-collections": preferNativeCollections,
    "prefer-tilde-require-path": preferTildeRequirePath,
    "require-file-extension": requireFileExtension,
    "prefer-const": preferConst,
    "rhino-const-compat": rhinoConstCompat,
    "rhino-const-conflict": rhinoConstConflict,
    "valid-custom-api-dir-name": validCustomApiDirName,
    "valid-custom-api-export": validCustomApiExport,
    "valid-hook-export": validHookExport,
    "valid-job-step-export": validJobStepExport,
    "valid-require-path": validRequirePath,
    "valid-step-type-definition": validStepTypeDefinition,
  },
}

export default sfcc
