
import React, { useState, useCallback, ChangeEvent, useEffect } from 'react';
import { generateThumbnail } from './services/geminiService';

// --- Helper Components (defined outside the main component) ---

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
    </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.644l7.5-7.5a1.012 1.012 0 0 1 1.434 0l7.5 7.5a1.012 1.012 0 0 1 0 .644l-7.5 7.5a1.012 1.012 0 0 1-1.434 0l-7.5-7.5Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
);

const EyeSlashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.243 4.243L6.228 6.228" />
    </svg>
);

interface ImageUploaderProps {
  id: string;
  label: string;
  onImageSelect: (file: File | null) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageSelect }) => {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      onImageSelect(null);
      setPreview(null);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setPreview(null);
      onImageSelect(null);
      const input = document.getElementById(id) as HTMLInputElement;
      if (input) input.value = '';
  }

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <div className="relative mt-2 flex justify-center rounded-lg border border-dashed border-gray-600 px-6 py-10 hover:border-indigo-400 transition-colors duration-300 bg-white/5 cursor-pointer">
        {preview ? (
          <>
            <img src={preview} alt="Preview" className="max-h-40 object-contain rounded-md" />
            <button 
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-700 transition-colors"
              aria-label="Remove image"
            >
              &times;
            </button>
          </>
        ) : (
          <div className="text-center">
            <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
            <div className="mt-4 flex text-sm leading-6 text-gray-400">
              <p className="pl-1">Tải ảnh lên</p>
            </div>
            <p className="text-xs leading-5 text-gray-500">PNG, JPG, WEBP</p>
          </div>
        )}
        <input id={id} name={id} type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
      </div>
    </div>
  );
};


// --- Main App Component ---

export default function App() {
  const [personalImage, setPersonalImage] = useState<File | null>(null);
  const [styleImage, setStyleImage] = useState<File | null>(null);
  const [title, setTitle] = useState<string>('');
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const [apiKey, setApiKey] = useState<string>('');
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [isKeySaved, setIsKeySaved] = useState<boolean>(false);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      setTempApiKey(savedKey);
      setIsKeySaved(true);
    }
  }, []);

  const handleSaveKey = () => {
    localStorage.setItem('gemini_api_key', tempApiKey);
    setApiKey(tempApiKey);
    setIsKeySaved(tempApiKey.trim() !== '');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const isFormValid = personalImage && styleImage && title.trim() !== '' && isKeySaved;

  const handleSubmit = useCallback(async () => {
    if (!isFormValid) {
        if (!isKeySaved) {
            setError("Vui lòng nhập và lưu API Key của bạn trước khi tạo ảnh.");
        } else {
            setError("Vui lòng điền đầy đủ thông tin: ảnh cá nhân, ảnh mẫu và tiêu đề.");
        }
        return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const resultImageUrl = await generateThumbnail(personalImage as File, styleImage as File, title, orientation, customPrompt, apiKey);
      setGeneratedImage(resultImageUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, [personalImage, styleImage, title, orientation, customPrompt, isFormValid, apiKey, isKeySaved]);

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-indigo-500 text-transparent bg-clip-text">
            APP TẠO THUMBNAIL
          </h1>
          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Tải lên ảnh của bạn và ảnh mẫu để AI tạo ra một thumbnail độc đáo cho YouTube hoặc Reels.
          </p>
        </header>

        <div className="max-w-md mx-auto mb-12 bg-gray-800/30 p-4 rounded-lg border border-gray-700">
            <label htmlFor="api-key" className="block text-sm font-medium text-gray-300 mb-2">
                API Key Gemini
            </label>
            <div className="flex items-center gap-2">
                <div className="relative flex-grow">
                    <input
                        id="api-key"
                        type={showApiKey ? 'text' : 'password'}
                        value={tempApiKey}
                        onChange={(e) => setTempApiKey(e.target.value)}
                        placeholder="Nhập API Key của bạn..."
                        className="block w-full rounded-md border-0 bg-white/10 py-2 pl-3 pr-10 text-white shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6 transition"
                    />
                    <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-white"
                        aria-label={showApiKey ? "Hide API key" : "Show API key"}
                    >
                        {showApiKey ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                    </button>
                </div>
                <button
                    onClick={handleSaveKey}
                    className="rounded-md bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors"
                >
                    Lưu
                </button>
            </div>
             {saveSuccess && <p className="text-green-400 text-sm mt-2">API Key đã được lưu thành công!</p>}
             {!isKeySaved && <p className="text-yellow-400 text-sm mt-2">Bạn cần lưu API Key để có thể tạo ảnh.</p>}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Controls Panel */}
          <div className="w-full lg:w-1/3 flex-shrink-0">
            <div className="space-y-8 bg-gray-800/50 p-6 rounded-2xl border border-gray-700 backdrop-blur-sm">
                <div className="flex gap-4">
                  <ImageUploader id="personal-image" label="1. Ảnh cá nhân" onImageSelect={setPersonalImage} />
                  <ImageUploader id="style-image" label="2. Ảnh mẫu thumbnail" onImageSelect={setStyleImage} />
                </div>

                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">3. Nội dung tiêu đề</label>
                    <input
                        type="text"
                        name="title"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="block w-full rounded-md border-0 bg-white/10 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6 transition"
                        placeholder="Tiêu đề thumbnail..."
                    />
                </div>

                <div>
                    <h3 className="block text-sm font-medium text-gray-300 mb-2">4. Định dạng ảnh</h3>
                    <fieldset className="mt-2">
                        <div className="grid grid-cols-2 gap-4">
                            <label htmlFor="landscape" className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none transition-all ${orientation === 'landscape' ? 'bg-indigo-600 border-indigo-500 ring-2 ring-indigo-500' : 'bg-white/10 border-gray-600 hover:bg-white/20'}`}>
                                <input type="radio" name="orientation" id="landscape" value="landscape" className="sr-only" checked={orientation === 'landscape'} onChange={() => setOrientation('landscape')} />
                                <span className="flex flex-1"><span className="flex flex-col"><span className="block text-sm font-medium text-white">Ngang (YouTube)</span><span className="mt-1 flex items-center text-sm text-gray-300">16:9</span></span></span>
                            </label>
                            <label htmlFor="portrait" className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none transition-all ${orientation === 'portrait' ? 'bg-indigo-600 border-indigo-500 ring-2 ring-indigo-500' : 'bg-white/10 border-gray-600 hover:bg-white/20'}`}>
                                <input type="radio" name="orientation" id="portrait" value="portrait" className="sr-only" checked={orientation === 'portrait'} onChange={() => setOrientation('portrait')} />
                                <span className="flex flex-1"><span className="flex flex-col"><span className="block text-sm font-medium text-white">Dọc (Reels)</span><span className="mt-1 flex items-center text-sm text-gray-300">9:16</span></span></span>
                            </label>
                        </div>
                    </fieldset>
                </div>
                
                <div>
                  <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-300 mb-2">5. Tùy chỉnh prompt (tùy chọn)</label>
                  <textarea
                    id="custom-prompt"
                    name="custom-prompt"
                    rows={3}
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    className="block w-full rounded-md border-0 bg-white/10 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6 transition"
                    placeholder="Ví dụ: thêm hiệu ứng ánh sáng neon, tông màu buồn..."
                  />
                </div>
                
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!isFormValid || isLoading}
                    className="w-full flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors duration-300"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Đang tạo...
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5"/>
                      Tạo Thumbnail
                    </>
                  )}
                </button>
            </div>
          </div>
          
          {/* Result Panel */}
          <div className="w-full lg:w-2/3 flex items-center justify-center bg-gray-800/50 p-6 rounded-2xl border border-gray-700 min-h-[400px] lg:min-h-0">
            <div className="w-full h-full flex flex-col items-center justify-center">
              {isLoading && (
                  <div className="text-center">
                      <svg className="animate-spin mx-auto h-10 w-10 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <p className="mt-4 text-gray-300">AI đang xử lý, vui lòng chờ trong giây lát...</p>
                  </div>
              )}
              {error && <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</div>}
              {generatedImage && (
                  <div className="text-center w-full">
                      <h3 className="text-xl font-semibold mb-4 text-gray-200">Kết quả của bạn!</h3>
                      <img src={generatedImage} alt="Generated Thumbnail" className={`rounded-lg shadow-2xl shadow-indigo-500/20 mx-auto ${orientation === 'landscape' ? 'w-full max-w-2xl' : 'max-h-[60vh]'}`} />
                      <a
                        href={generatedImage}
                        download="thumbnail.png"
                        className="mt-6 inline-block rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 transition-colors"
                      >
                        Tải xuống
                      </a>
                  </div>
              )}
              {!isLoading && !error && !generatedImage && (
                  <div className="text-center text-gray-500">
                      <p>Kết quả thumbnail sẽ xuất hiện ở đây.</p>
                  </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
