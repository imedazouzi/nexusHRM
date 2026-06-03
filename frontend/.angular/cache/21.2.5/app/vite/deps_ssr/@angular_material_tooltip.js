import { createRequire } from 'module';const require = createRequire(import.meta.url);
import {
  MAT_TOOLTIP_DEFAULT_OPTIONS,
  MAT_TOOLTIP_SCROLL_STRATEGY,
  MatTooltip,
  SCROLL_THROTTLE_MS,
  TOOLTIP_PANEL_CLASS,
  TooltipComponent,
  getMatTooltipInvalidPositionError
} from "./chunk-4CXLWUY4.js";
import {
  OverlayModule
} from "./chunk-CZSP677E.js";
import "./chunk-ZNA32DXV.js";
import {
  CdkScrollableModule
} from "./chunk-6ULZWCXA.js";
import "./chunk-SSPGIR53.js";
import "./chunk-HZAFOQ6G.js";
import "./chunk-JS5ASQ4R.js";
import "./chunk-KQYFGZWB.js";
import {
  A11yModule
} from "./chunk-VGBEXAU3.js";
import "./chunk-HAZYOZPT.js";
import "./chunk-7VJHHASY.js";
import "./chunk-UUZJYWAU.js";
import {
  BidiModule
} from "./chunk-ZE3DD6MV.js";
import "./chunk-4LKRISZB.js";
import "./chunk-2DFWRPCK.js";
import "./chunk-K67ZHHXJ.js";
import "./chunk-PXT5KVAK.js";
import "./chunk-FEHIYCXN.js";
import "./chunk-WMCIWDJY.js";
import {
  NgModule,
  require_operators,
  setClassMetadata,
  ɵɵdefineInjector,
  ɵɵdefineNgModule
} from "./chunk-TIPPOAWF.js";
import {
  require_cjs
} from "./chunk-O5J3CNTX.js";
import {
  __toESM
} from "./chunk-6DU2HRTW.js";

// node_modules/@angular/material/fesm2022/tooltip.mjs
var import_operators = __toESM(require_operators(), 1);
var import_rxjs = __toESM(require_cjs(), 1);
var MatTooltipModule = class _MatTooltipModule {
  static ɵfac = function MatTooltipModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatTooltipModule)();
  };
  static ɵmod = ɵɵdefineNgModule({
    type: _MatTooltipModule,
    imports: [A11yModule, OverlayModule, MatTooltip, TooltipComponent],
    exports: [MatTooltip, TooltipComponent, BidiModule, CdkScrollableModule]
  });
  static ɵinj = ɵɵdefineInjector({
    imports: [A11yModule, OverlayModule, BidiModule, CdkScrollableModule]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatTooltipModule, [{
    type: NgModule,
    args: [{
      imports: [A11yModule, OverlayModule, MatTooltip, TooltipComponent],
      exports: [MatTooltip, TooltipComponent, BidiModule, CdkScrollableModule]
    }]
  }], null, null);
})();
export {
  MAT_TOOLTIP_DEFAULT_OPTIONS,
  MAT_TOOLTIP_SCROLL_STRATEGY,
  MatTooltip,
  MatTooltipModule,
  SCROLL_THROTTLE_MS,
  TOOLTIP_PANEL_CLASS,
  TooltipComponent,
  getMatTooltipInvalidPositionError
};
//# sourceMappingURL=@angular_material_tooltip.js.map
