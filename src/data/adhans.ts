export interface AdhanAudioItem {
  id: string;
  nameAr: string;
  nameEn: string;
  muadhinAr: string;
  locationAr: string;
  url: string;
}

export const ADHAN_LIST: AdhanAudioItem[] = [
  {
    id: 'makkah',
    nameAr: 'أذان المسجد الحرام (مكة المكرمة)',
    nameEn: 'Makkah Al-Haram Adhan',
    muadhinAr: 'الشيخ علي ملا / الحرم المكي',
    locationAr: 'مكة المكرمة',
    url: 'https://archive.org/download/July12013MakkahMaghribAdhan/SheikhKhoja_MaghribAdhan_7-1-13.mp3',
  },
  {
    id: 'madinah',
    nameAr: 'أذان المسجد النبوي (المدينة المنورة)',
    nameEn: 'Madinah Al-Nabawi Adhan',
    muadhinAr: 'الشيخ إياد / محمد السريحي',
    locationAr: 'المدينة المنورة',
    url: 'https://archive.org/download/MadinahAsrAdhan2913SheikhSurayhi/Madinah%20Asr%20Adhan%202-9-13%20Sheikh%20Surayhi.mp3',
  },
  {
    id: 'alafasy',
    nameAr: 'أذان الشيخ مشاري راشد العفاسي',
    nameEn: 'Mishary Rashid Alafasy Adhan',
    muadhinAr: 'مشاري راشد العفاسي',
    locationAr: 'مقام حجاز / عذب',
    url: 'https://archive.org/download/Athan-AlafasyByDarifton/Athan-Alafasy1431.mp3',
  },
];
