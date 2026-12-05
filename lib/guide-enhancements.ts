import content from './guide-enhancements.json' with {type:'json'};
export type GuideFigure={src:string;alt:string;caption:string};
export type GuideEnhancement={title:string;labels:string[];steps:string[];table:{title:string;columns:string[];rows:string[][]};callout:string;figures:GuideFigure[]};
export const guideEnhancements:Record<string,GuideEnhancement>=content;
