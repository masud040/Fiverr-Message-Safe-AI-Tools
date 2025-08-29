"use client"
import { checkRestrictedWords, highlightRestrictedWords } from './lib/utils';
import { optimizeMessageWithAI } from './lib/openai';
import { useEffect, useState } from 'react';


export default function Home() {
  const [message, setMessage] = useState('');
  const [checkedMessage, setCheckedMessage] = useState('');
  const [optimizedMessage, setOptimizedMessage] = useState('');
  const [restrictedWordsFound, setRestrictedWordsFound] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'checked' | 'optimized'>('checked');
  
  // API Key Management States
  const [apiKey, setApiKey] = useState('');
  const [tempApiKey, setTempApiKey] = useState('');
  const [isApiKeyValid, setIsApiKeyValid] = useState(false);
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);
  const [apiKeyError, setApiKeyError] = useState('');
  const [isEditingKey, setIsEditingKey] = useState(false);

  // Load APIeeeee key from localStorage on component mount
  useEffect(() => {
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      setIsApiKeyValid(true);
      setShowApiKeyInput(false);
    }
  }, []);

  const handleSaveApiKey = () => {
    if (!tempApiKey.trim()) {
      setApiKeyError('Please enter an API key');
      return;
    }
    
    if (!tempApiKey.startsWith('sk-')) {
      setApiKeyError('Invalid API key format. OpenAI keys start with "sk-"');
      return;
    }

    localStorage.setItem('openai_api_key', tempApiKey);
    setApiKey(tempApiKey);
    setIsApiKeyValid(true);
    setShowApiKeyInput(false);
    setApiKeyError('');
    setIsEditingKey(false);
    setTempApiKey('');
  };

  const handleEditApiKey = () => {
    setIsEditingKey(true);
    setShowApiKeyInput(true);
    setTempApiKey('');
  };

  const handleRemoveApiKey = () => {
    localStorage.removeItem('openai_api_key');
    setApiKey('');
    setIsApiKeyValid(false);
    setShowApiKeyInput(true);
    setApiKeyError('');
    setIsEditingKey(false);
    setTempApiKey('');
  };

  const handleCheckMessage = () => {
    const foundWords = checkRestrictedWords(message);
    setRestrictedWordsFound(foundWords);
    setCheckedMessage(message);
    setActiveTab('checked');
  };

  const handleOptimizeWithAI = async () => {
    if (!message.trim()) return;
    
    if (!apiKey) {
      setApiKeyError('Please set your OpenAI API key first');
      setShowApiKeyInput(true);
      return;
    }
    
    setIsLoading(true);
    setApiKeyError('');
    
    try {
      const optimized = await optimizeMessageWithAI(message, apiKey);
      setOptimizedMessage(optimized);
      setActiveTab('optimized');
    } catch (error: any) {
      console.error('Error optimizing message:', error);
      
      // Handle specific API key errors
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        setApiKeyError('Invalid API key. Please check and update your key.');
        setShowApiKeyInput(true);
        setIsApiKeyValid(false);
      } else if (error.message?.includes('429')) {
        setApiKeyError('Rate limit exceeded. Please try again later.');
      } else if (error.message?.includes('insufficient_quota')) {
        setApiKeyError('API quota exceeded. Please check your OpenAI account.');
      } else {
        setApiKeyError('Failed to optimize. Please check your API key and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = async () => {
    const textToCopy = activeTab === 'optimized' ? optimizedMessage : message;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    } catch (err) {
      setCopySuccess('Failed to copy');
    }
  };

  const handleClearAll = () => {
    setMessage('');
    setCheckedMessage('');
    setOptimizedMessage('');
    setRestrictedWordsFound([]);
    setActiveTab('checked');
  };

  const maskApiKey = (key: string) => {
    if (!key) return '';
    return `${key.substring(0, 7)}...${key.substring(key.length - 4)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Fiverr Message Safe Tool
          </h1>
          <p className="text-gray-600">
            Check and optimize your messages to comply with Fiverr's guidelines
          </p>
        </div>

        {/* API Key Configuration Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              OpenAI API Configuration
            </h2>
            {isApiKeyValid && !isEditingKey && (
              <div className="flex gap-2">
                <button
                  onClick={handleEditApiKey}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Change Key
                </button>
                <button
                  onClick={handleRemoveApiKey}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Show masked key if valid and not editing */}
          {isApiKeyValid && !isEditingKey && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-medium text-green-700">API Key Active</span>
                </div>
                <span className="text-sm text-gray-600 font-mono bg-white px-2 py-1 rounded">
                  {maskApiKey(apiKey)}
                </span>
              </div>
            </div>
          )}

          {/* Show input field if needed */}
          {(showApiKeyInput || !isApiKeyValid) && (
            <div>
              <div className="mb-3">
                <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-2">
                  Enter your OpenAI API Key
                </label>
                <div className="flex gap-2">
                  <input
                    id="apiKey"
                    type="password"
                    value={tempApiKey}
                    onChange={(e) => {
                      setTempApiKey(e.target.value);
                      setApiKeyError('');
                    }}
                    placeholder="sk-..."
                    className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  />
                  <button
                    onClick={handleSaveApiKey}
                    className="px-6 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Save Key
                  </button>
                  {isEditingKey && (
                    <button
                      onClick={() => {
                        setIsEditingKey(false);
                        setShowApiKeyInput(false);
                        setTempApiKey('');
                        setApiKeyError('');
                      }}
                      className="px-4 py-2 bg-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* API Key Error */}
              {apiKeyError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                  <p className="text-sm text-red-700 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {apiKeyError}
                  </p>
                </div>
              )}

              <div className="text-sm text-gray-600">
                <p>🔒 Your API key is stored locally in your browser</p>
                <p className="mt-1">
                  Get your API key from{' '}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    OpenAI Dashboard
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {/* Input Section */}
          <div className="mb-6">
            <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
              Your Message
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste your Fiverr message here..."
              className="w-full h-40 p-4 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-500">
                {message.length} characters
              </span>
              {message && (
                <button
                  onClick={handleClearAll}
                  className="text-sm text-red-500 hover:text-red-700 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={handleCheckMessage}
              disabled={!message.trim()}
              className="flex-1 min-w-[140px] bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Check Message
            </button>
            <button
              onClick={handleOptimizeWithAI}
              disabled={!message.trim() || isLoading || !isApiKeyValid}
              className="flex-1 min-w-[140px] bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              title={!isApiKeyValid ? "Please set your API key first" : ""}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Optimizing...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Optimize with AI
                </>
              )}
            </button>
            <button
              onClick={handleCopyMessage}
              disabled={!message.trim()}
              className="min-w-[140px] bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              {copySuccess ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  {copySuccess}
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy Message
                </>
              )}
            </button>
          </div>

          {/* Results Section */}
          {(checkedMessage || optimizedMessage) && (
            <div className="border-t pt-6">
              {/* Tabs */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setActiveTab('checked')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === 'checked'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Checked Message
                </button>
                {optimizedMessage && (
                  <button
                    onClick={() => setActiveTab('optimized')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      activeTab === 'optimized'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    AI Optimized
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="bg-gray-50 rounded-lg p-4">
                {activeTab === 'checked' && checkedMessage && (
                  <>
                    {restrictedWordsFound.length > 0 && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm font-semibold text-red-700 mb-2">
                          ⚠️ Restricted words found ({restrictedWordsFound.length}):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {restrictedWordsFound.map((word, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-red-200 text-red-700 rounded text-sm font-medium"
                            >
                              {word}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {restrictedWordsFound.length === 0 && (
                      <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm font-semibold text-green-700">
                          ✅ No restricted words found! Your message is safe.
                        </p>
                      </div>
                    )}
                    <div 
                      className="whitespace-pre-wrap text-gray-700"
                      dangerouslySetInnerHTML={{ 
                        __html: highlightRestrictedWords(checkedMessage) 
                      }}
                    />
                  </>
                )}

                {activeTab === 'optimized' && optimizedMessage && (
                  <div>
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-semibold text-green-700">
                        ✨ AI-optimized message (restricted words removed)
                      </p>
                    </div>
                    <div className="whitespace-pre-wrap text-gray-700">
                      {optimizedMessage}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="mt-6 bg-blue-50 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">
            📋 Restricted Words We Check
          </h3>
          <p className="text-sm text-blue-700 mb-3">
            This tool checks for common words that may violate Fiverr's Terms of Service:
          </p>
          <div className="flex flex-wrap gap-2">
            {['email', 'WhatsApp', 'PayPal', 'phone', 'contact', 'money outside', 
              'payment outside', 'direct link', 'Telegram', 'Skype', 'WeChat', 
              'Facebook', 'Instagram', 'LinkedIn'].map((word) => (
              <span
                key={word}
                className="px-3 py-1 bg-white text-blue-700 rounded-full text-sm border border-blue-200"
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
