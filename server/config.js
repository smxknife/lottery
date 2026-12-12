/**
 * 奖品设置
 *
 * 抽奖单位是「奖项」，展示单位是「产品」：
 *   - 奖项层字段：type / text / count / each
 *   - items     ：该奖项下的产品列表，用于页面左侧按产品展示
 *
 * 字段说明：
 *   type  : 奖项唯一标识（数字，不要重复）。0 是特别奖占位，其它奖项不可使用
 *   text  : 奖项名，例如「五等奖」
 *   count : 该奖项共计份数（= items 中所有产品 count 之和）
 *   each  : 该奖项「点击抽奖一次」抽取的个数，默认 1
 *   items : 该奖项下的产品列表
 *           title : 产品名
 *           count : 该产品份数
 *           img   : 产品图片，放在 product/public/img 下，如 "../img/xxx.jpg"；
 *                   （留空 "" 时页面用产品名首字作为占位图标，不会显示破图）
 *
 * 单次抽取个数示例：
 *   特等奖 共计 1 个，单次抽 1 个
 *   一等奖 共计 2 个，单次抽 1 个
 *   二等奖 共计 3 个，单次抽 1 个
 *   三等奖 共计 4 个，单次抽 1 个
 *   四等奖 共计 5 个，单次抽 1 个
 *   五等奖 共计 15 个，单次抽 5 个
 */
const prizes = [
  {
    type: 0,
    count: 1000,
    text: "特别奖"
  },
  {
    type: 1,
    count: 1,
    each: 1,
    text: "特等奖",
    items: [
      { title: "三亚双人行+5天假期", count: 1, img: "/img/secrit.jpg" }
    ]
  },
  {
    type: 2,
    count: 2,
    each: 1,
    text: "一等奖",
    items: [
      { title: "iPhone17promax 512G", count: 2, img: "/img/huawei.png" }
    ]
  },
  {
    type: 3,
    count: 3,
    each: 1,
    text: "二等奖",
    items: [
      { title: "iPad Air", count: 1, img: "/img/ipad.jpg" },
      { title: "戴森扫地机器人", count: 1, img: "/img/secrit.jpg" },
      { title: "索尼ZVE10", count: 1, img: "/img/mbp.jpg" }
    ]
  },
  {
    type: 4,
    count: 4,
    each: 1,
    text: "三等奖",
    items: [
      { title: "大疆packet3", count: 1, img: "/img/spark.jpg" },
      { title: "小米电视65寸", count: 1, img: "/img/mbp.jpg" },
      { title: "任天堂switch2", count: 1, img: "/img/secrit.jpg" },
      { title: "影石insta360 Acepro", count: 1, img: "/img/secrit.jpg" }
    ]
  },
  {
    type: 5,
    count: 5,
    each: 1,
    text: "四等奖",
    items: [
      { title: "佳能照片打印机", count: 1, img: "/img/secrit.jpg" },
      { title: "富士wide400", count: 1, img: "/img/secrit.jpg" },
      { title: "柏翠咖啡机", count: 1, img: "/img/secrit.jpg" },
      { title: "小米足浴器", count: 1, img: "/img/secrit.jpg" },
      { title: "迪卡侬山地自行车", count: 1, img: "/img/secrit.jpg" }
    ]
  },
  {
    type: 6,
    count: 15,
    each: 5,
    text: "五等奖",
    items: [
      { title: "微波烤箱一体机", count: 2, img: "/img/secrit.jpg" },
      { title: "美菱茶吧机", count: 2, img: "/img/secrit.jpg" },
      { title: "小熊和面机", count: 1, img: "/img/secrit.jpg" },
      { title: "小米踢脚线取暖器", count: 2, img: "/img/secrit.jpg" },
      { title: "京东卡500元", count: 2, img: "/img/secrit.jpg" },
      { title: "围炉煮茶器", count: 1, img: "/img/secrit.jpg" },
      { title: "刮刮乐", count: 2, img: "/img/secrit.jpg" },
      { title: "九阳空气炸锅", count: 1, img: "/img/secrit.jpg" },
      { title: "露营套装", count: 1, img: "/img/secrit.jpg" },
      { title: "小熊多功能料理锅", count: 1, img: "/img/secrit.jpg" }
    ]
  }
];

/**
 * 卡片公司名称标识
 */
const COMPANY = "一心向上";

module.exports = {
  prizes,
  COMPANY
};
