declare module "arabic-reshaper" {
  interface ArabicReshaper {
    reshape(text: string): string;
  }

  const arabicReshaper: ArabicReshaper;
  export default arabicReshaper;
}

