import {
  MAT_TOOLTIP_DEFAULT_OPTIONS,
  MAT_TOOLTIP_SCROLL_STRATEGY,
  MatTooltip,
  SCROLL_THROTTLE_MS,
  TOOLTIP_PANEL_CLASS,
  TooltipComponent,
  getMatTooltipInvalidPositionError
} from "./chunk-C5A53FZH.js";
import {
  OverlayModule
} from "./chunk-NMUWI37F.js";
import "./chunk-MWJC7MNZ.js";
import "./chunk-WKFRSKZC.js";
import "./chunk-VON75VBJ.js";
import "./chunk-PLJ2QXBA.js";
import {
  CdkScrollableModule
} from "./chunk-SNW7JG6L.js";
import "./chunk-GUGIMSVJ.js";
import {
  A11yModule
} from "./chunk-SEUQO4X3.js";
import "./chunk-XYF5OZF3.js";
import "./chunk-2KYBHSGN.js";
import "./chunk-N4DOILP3.js";
import "./chunk-VKCZKUFV.js";
import "./chunk-3NKBWFCI.js";
import "./chunk-C4AAED4O.js";
import "./chunk-5H35EI6S.js";
import "./chunk-VGHM4RAZ.js";
import "./chunk-2IWVREXX.js";
import {
  BidiModule
} from "./chunk-QZM7M5UU.js";
import {
  NgModule,
  setClassMetadata,
  ɵɵdefineInjector,
  ɵɵdefineNgModule
} from "./chunk-AEKKE4MO.js";
import "./chunk-RSS3ODKE.js";
import "./chunk-GOMI4DH3.js";

// node_modules/@angular/material/fesm2022/tooltip.mjs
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
