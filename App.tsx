import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Loader } from './components/Loader';
import { Logo } from './components/Logo';
import { generateReadWithMeImage } from './services/geminiService';
import { ImageFile, GeneratedContent } from './types';
import { base64ToPart } from './utils/imageUtils';

const sceneSuggestions = [
  "sitting in a cozy library with a warm fireplace",
  "standing in a sunny park with flowers",
  "on a futuristic spaceship overlooking Earth",
  "in a magical forest with glowing mushrooms",
  "at a bustling city cafe",
  "on a serene beach at sunset",
];

const imageStyles: { [key: string]: string } = {
  'Default': 'Create a standard, realistic image.',
  'Cinematic': 'Apply a cinematic look with dramatic lighting and color grading.',
  'Vintage Film': 'Emulate a vintage film photograph with grain and faded colors.',
  'Vibrant & Sharp': 'Create a vibrant, sharp, and highly detailed image.',
  'Classic B&W': 'Render the image in a classic, high-contrast black and white style.',
  'Soft Portrait': 'Use a soft-focus, dreamy portrait style with a shallow depth of field.',
  'Anime Style': 'Redraw the scene in a colorful anime/manga art style.',
  'Fantasy Art': 'Reimagine the scene as a digital painting in a fantasy art style.',
};

const imageResolutions: { [key: string]: string } = {
  'YouTube (16:9)': 'with a 16:9 aspect ratio, suitable for a YouTube thumbnail',
  'Instagram Square (1:1)': 'with a 1:1 square aspect ratio',
  'Instagram Portrait (4:5)': 'with a 4:5 portrait aspect ratio',
  'Story/Reel/TikTok (9:16)': 'with a 9:16 vertical aspect ratio',
  'Twitter/X (16:9)': 'with a 16:9 aspect ratio, suitable for a Twitter/X post',
};


const App: React.FC = () => {
  const [portrait, setPortrait] = useState<ImageFile | null>(null);
  const [bookCover, setBookCover] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<string>('Default');
  const [selectedResolution, setSelectedResolution] = useState<string>('YouTube (16:9)');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!portrait || !bookCover || !prompt) {
      setError('Please upload both images and provide a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedContent(null);

    const portraitPart = base64ToPart(portrait.base64);
    const bookCoverPart = base64ToPart(bookCover.base64);

    if (!portraitPart || !bookCoverPart) {
        setError('There was an issue processing the images. Please try again.');
        setIsLoading(false);
        return;
    }

    try {
      const stylePrompt = imageStyles[selectedStyle];
      const resolutionPrompt = imageResolutions[selectedResolution];
      const result = await generateReadWithMeImage(portraitPart, bookCoverPart, prompt, stylePrompt, resolutionPrompt);
      setGeneratedContent(result);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [portrait, bookCover, prompt, selectedStyle, selectedResolution]);

  const isFormComplete = !!portrait && !!bookCover && prompt.trim().length > 0;

  const handleDownload = () => {
    if (!generatedContent?.imageUrl) return;
    const link = document.createElement('a');
    link.href = generatedContent.imageUrl;
    link.download = 'cover-story.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <Logo />
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
            Cover Story Creator
          </h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
            The quickest way to design thumbnails your audience can’t ignore.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Create Your Image</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ImageUploader id="portrait" label="1. Upload Portrait" onImageUpload={setPortrait} />
                <ImageUploader id="book-cover" label="2. Upload Book Cover" onImageUpload={setBookCover} />
              </div>
              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">3. Describe the scene</label>
                <textarea
                  id="prompt"
                  rows={4}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                  placeholder="e.g., sitting in a cozy library with a warm fireplace, standing in a sunny park with flowers..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                <div className="mt-2">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Or try one of these ideas:</p>
                  <div className="flex flex-wrap gap-2">
                    {sceneSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setPrompt(suggestion)}
                        className="px-3 py-1 text-sm bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor="style-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">4. Choose an image style</label>
                <select
                  id="style-select"
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 appearance-none bg-no-repeat bg-right-8"
                  style={{ backgroundImage: `url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%236b7280%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')`, backgroundSize: '0.6em', backgroundPosition: 'right 1rem center' }}
                >
                  {Object.keys(imageStyles).map(style => (
                      <option key={style} value={style}>{style}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="resolution-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">5. Choose an image resolution</label>
                <select
                  id="resolution-select"
                  value={selectedResolution}
                  onChange={(e) => setSelectedResolution(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 appearance-none bg-no-repeat bg-right-8"
                  style={{ backgroundImage: `url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%236b7280%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')`, backgroundSize: '0.6em', backgroundPosition: 'right 1rem center' }}
                >
                  {Object.keys(imageResolutions).map(res => (
                      <option key={res} value={res}>{res}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleGenerate}
                disabled={!isFormComplete || isLoading}
                className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed disabled:dark:bg-indigo-800 disabled:dark:text-slate-400 transition-all duration-200 ease-in-out flex items-center justify-center shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </>
                ) : (
                  'Generate Image'
                )}
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center min-h-[300px] lg:min-h-0">
            {isLoading && <Loader />}
            {error && <div className="text-center text-red-500 dark:text-red-400"><p className="font-bold">An error occurred:</p><p>{error}</p></div>}
            {!isLoading && !error && generatedContent && (
              <div className="w-full text-center">
                <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Your Creation</h3>
                <img
                  src={generatedContent.imageUrl}
                  alt="Generated 'Read With Me' scene"
                  className="w-full max-w-lg mx-auto rounded-lg shadow-md object-contain"
                />
                {generatedContent.text && (
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-700 p-3 rounded-md">{generatedContent.text}</p>
                )}
                <button
                  onClick={handleDownload}
                  className="mt-6 bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition-colors duration-200 shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-slate-800"
                >
                  Download Image
                </button>
              </div>
            )}
            {!isLoading && !error && !generatedContent && (
              <div className="text-center text-slate-500 dark:text-slate-400">
                <p className="text-lg">Your generated image will appear here.</p>
                <p className="text-sm">Fill out the form to get started!</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;