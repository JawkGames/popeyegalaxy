import { LANGUAGES } from './languages.js';
import { read, save } from './save.js';
export { LANGUAGES };
// The title is invariant across all 16 locales.
export const gameTitle = 'Popeye Galaxy';
const data = {
  en: 'Play|Wave|Pause|Resume|Menu|Game over|One more life|Wave clear|Best|Spinach|Language|Retry|Shop|Fire|Auto fire|Fire rate|Shield|Lives|Power duration|Settings|Controls|Buttons|Drag',
  tr: 'Oyna|Dalga|Duraklat|Devam|Menü|Oyun bitti|Bir hak daha|Dalga tamam|Rekor|Ispanak|Dil|Tekrar|Dükkan|ATEŞ|Otomatik ateş|Atış hızı|Kalkan|Can|Güç süresi|Ayarlar|Kontrol|Düğme|Sürükle',
  es: 'Jugar|Oleada|Pausa|Seguir|Menú|Fin|Una vida más|¡Superada!|Récord|Espinaca|Idioma|Reintentar|Tienda|Fuego|Disparo automático|Cadencia|Escudo|Vidas|Duración|Ajustes|Control|Botones|Arrastrar',
  fr: 'Jouer|Vague|Pause|Reprendre|Menu|Fin|Une vie de plus|Victoire !|Record|Épinards|Langue|Rejouer|Boutique|Tir|Tir automatique|Cadence|Bouclier|Vies|Durée|Réglages|Commandes|Boutons|Glisser',
  de: 'Spielen|Welle|Pause|Weiter|Menü|Spielende|Noch ein Leben|Geschafft!|Rekord|Spinat|Sprache|Neustart|Laden|Feuer|Automatikfeuer|Feuerrate|Schild|Leben|Effektdauer|Optionen|Steuerung|Tasten|Ziehen',
  pt: 'Jogar|Onda|Pausa|Voltar|Menu|Fim de jogo|Mais uma vida|Concluída!|Recorde|Espinafre|Idioma|Repetir|Loja|Atirar|Tiro automático|Cadência|Escudo|Vidas|Duração|Ajustes|Controle|Botões|Arrastar',
  ru: 'Играть|Волна|Пауза|Далее|Меню|Конец игры|Ещё жизнь|Победа!|Рекорд|Шпинат|Язык|Снова|Магазин|Огонь|Автоогонь|Скорострельность|Щит|Жизни|Длительность|Настройки|Управление|Кнопки|Жест',
  id: 'Main|Gelombang|Jeda|Lanjut|Menu|Tamat|Satu nyawa lagi|Berhasil!|Rekor|Bayam|Bahasa|Ulang|Toko|Tembak|Tembak otomatis|Laju tembak|Perisai|Nyawa|Durasi|Pengaturan|Kontrol|Tombol|Geser',
  vi: 'Chơi|Đợt|Tạm dừng|Tiếp tục|Menu|Kết thúc|Thêm một mạng|Hoàn tất!|Kỷ lục|Cải bó xôi|Ngôn ngữ|Chơi lại|Cửa hàng|Bắn|Tự động bắn|Tốc độ bắn|Khiên|Mạng|Thời lượng|Cài đặt|Điều khiển|Nút|Kéo',
  ja: 'プレイ|ウェーブ|一時停止|再開|メニュー|ゲーム終了|もう一機|クリア！|最高|ほうれん草|言語|再挑戦|ショップ|発射|自動射撃|連射速度|シールド|残機|効果時間|設定|操作|ボタン|ドラッグ',
  zh: '开始|波次|暂停|继续|菜单|游戏结束|再来一条命|过关！|最高分|菠菜|语言|重试|商店|射击|自动射击|射速|护盾|生命|持续时间|设置|操作|按钮|拖动',
  ko: '시작|웨이브|일시 정지|계속|메뉴|게임 종료|목숨 추가|성공!|최고|시금치|언어|재시도|상점|발사|자동 사격|발사 속도|보호막|목숨|지속 시간|설정|조작|버튼|드래그',
  hi: 'खेलें|लहर|विराम|जारी रखें|मेनू|खेल खत्म|एक और जीवन|सफल!|रिकॉर्ड|पालक|भाषा|फिर खेलें|दुकान|गोली|ऑटो फ़ायर|गोली की गति|ढाल|जीवन|शक्ति अवधि|सेटिंग्स|नियंत्रण|बटन|खींचें',
  ar: 'العب|موجة|توقف|استئناف|القائمة|انتهت اللعبة|حياة إضافية|نجحت!|الأفضل|سبانخ|اللغة|إعادة|المتجر|إطلاق|إطلاق تلقائي|سرعة الإطلاق|درع|حياة|مدة القوة|الإعدادات|التحكم|أزرار|سحب',
  bn: 'খেলুন|ঢেউ|বিরতি|চালিয়ে যান|মেনু|খেলা শেষ|আরেকটি জীবন|সফল!|সেরা|পালং|ভাষা|আবার|দোকান|গুলি|স্বয়ংক্রিয় গুলি|গুলির গতি|ঢাল|জীবন|শক্তির সময়|সেটিংস|নিয়ন্ত্রণ|বোতাম|টানুন',
  ur: 'کھیلیں|لہر|وقفہ|جاری رکھیں|مینو|کھیل ختم|ایک اور جان|کامیابی!|ریکارڈ|پالک|زبان|دوبارہ|دکان|فائر|خودکار فائر|فائر کی رفتار|ڈھال|جانیں|طاقت کا دورانیہ|ترتیبات|کنٹرول|بٹن|کھینچیں',
};
let lang = read('lang', navigator.language.split('-')[0]);
export function select(k) {
  lang = k;
  save('lang', k);
}
export const t = (i) => (data[lang] || data.en).split('|')[i];
