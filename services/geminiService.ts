
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove "data:mime/type;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const generateThumbnail = async (
  personalImageFile: File,
  styleImageFile: File,
  title: string,
  orientation: 'landscape' | 'portrait',
  customPrompt: string,
  apiKey: string
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key chưa được cung cấp. Vui lòng nhập và lưu API Key của bạn.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const [personalImageBase64, styleImageBase64] = await Promise.all([
      fileToBase64(personalImageFile),
      fileToBase64(styleImageFile),
    ]);

    const orientationText = orientation === 'landscape' ? 'ngang (tỷ lệ 16:9 cho YouTube)' : 'dọc (tỷ lệ 9:16 cho Reels)';

    const prompt = `
      Tạo một ảnh thumbnail chuyên nghiệp và hấp dẫn.
      - **Chủ thể chính**: Sử dụng người trong "Ảnh cá nhân". Tách nền nếu cần và đặt họ ở vị trí nổi bật nhất.
      - **Phong cách & Bố cục**: Lấy cảm hứng mạnh mẽ từ "Ảnh mẫu thumbnail". Sao chép phong cách thiết kế, bảng màu, bố cục, và kiểu chữ từ ảnh mẫu này.
      - **Tiêu đề**: Thêm văn bản sau vào vị trí nổi bật trên thumbnail: "${title}". Phông chữ phải lớn, rõ ràng, dễ đọc và phù-hợp-với phong cách của ảnh mẫu.
      - **Định dạng**: Ảnh cuối cùng phải có định dạng ${orientationText}.
      - **Yêu cầu thêm**: ${customPrompt || 'Không có.'}
      - **Quan trọng**: Kết hợp tất cả các yếu-tố một-cách hài-hòa để tạo ra một thumbnail chất-lượng-cao, thu-hút người xem. KHÔNG được thêm bất kỳ văn bản nào khác ngoài tiêu đề đã cho.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: personalImageBase64,
              mimeType: personalImageFile.type,
            },
          },
          { text: "Đây là 'Ảnh cá nhân'." },
          {
            inlineData: {
              data: styleImageBase64,
              mimeType: styleImageFile.type,
            },
          },
          { text: "Đây là 'Ảnh mẫu thumbnail'." },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }

    throw new Error("Không tìm thấy hình ảnh nào trong phản hồi từ AI. Vui lòng thử lại.");

  } catch (error) {
    console.error("Error generating thumbnail:", error);
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            return Promise.reject("API Key không hợp lệ. Vui lòng kiểm tra lại.");
        }
        return Promise.reject(error.message);
    }
    return Promise.reject("Đã xảy ra lỗi không xác định.");
  }
};
