import "server-only";
import OpenCC from "opencc-js/t2cn";
const convert = OpenCC.Converter({ from: "tw", to: "cn" });
export function simplify(value: string) {
  return convert(value)
    .replaceAll("牠", "它")
    .replaceAll("萤幕", "屏幕")
    .replaceAll("传讯息", "发消息")
    .replaceAll("联络", "联系")
    .replaceAll("想像", "想象")
    .replaceAll("公车", "公交车")
    .replaceAll("倒楣", "倒霉")
    .replaceAll("相簿", "相册")
    .replaceAll("讯号", "信号");
}
