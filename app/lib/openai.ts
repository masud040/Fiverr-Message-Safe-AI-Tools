export async function optimizeMessageWithAI(
  message: string,
  apiKey: string
): Promise<string> {
  try {
    const response = await fetch('/api/optimize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, apiKey }),
    });

    if (!response.ok) {
      let errorData: { error?: string } = {};
      try {
        errorData = await response.json();
      } catch {
        // ignore JSON parse errors
      }
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data: { optimizedMessage: string } = await response.json();
    return data.optimizedMessage;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error calling OpenAI API:', error.message);
      throw error;
    } else {
      console.error('Unknown error calling OpenAI API:', error);
      throw new Error('Unknown error calling OpenAI API');
    }
  }
}