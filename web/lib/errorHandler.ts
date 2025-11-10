/**
 * Custom API Error class for categorizing different types of errors
 */
export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public category: 'network' | 'server' | 'validation' | 'authentication' | 'unknown',
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

/**
 * Categorizes error based on status code
 */
function categorizeError(statusCode: number): 'network' | 'server' | 'validation' | 'authentication' | 'unknown' {
  if (statusCode === 0) return 'network';
  if (statusCode === 401 || statusCode === 403) return 'authentication';
  if (statusCode >= 400 && statusCode < 500) return 'validation';
  if (statusCode >= 500) return 'server';
  return 'unknown';
}

/**
 * Generic API call handler with error handling and categorization
 * @param apiCall - The async function that makes the API call
 * @returns The result of the API call
 * @throws APIError with categorized error information
 */
export async function handleAPICall<T>(
  apiCall: () => Promise<Response>
): Promise<T> {
  try {
    const response = await apiCall();
    
    // Check if response is ok
    if (!response.ok) {
      let errorMessage = 'Error en la solicitud';
      let errorDetails = null;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.detail || errorMessage;
        errorDetails = errorData;
      } catch {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new APIError(
        errorMessage,
        response.status,
        categorizeError(response.status),
        errorDetails
      );
    }
    
    // Parse successful response
    const data = await response.json();
    return data as T;
    
  } catch (error) {
    // If it's already an APIError, rethrow it
    if (error instanceof APIError) {
      throw error;
    }
    
    // Handle network errors (fetch failures)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new APIError(
        'Error de conexión. Verifica tu conexión a internet.',
        0,
        'network'
      );
    }
    
    // Handle other unknown errors
    throw new APIError(
      error instanceof Error ? error.message : 'Error inesperado',
      500,
      'unknown',
      error
    );
  }
}

/**
 * Get user-friendly error message based on error category
 */
export function getUserFriendlyErrorMessage(error: APIError): string {
  switch (error.category) {
    case 'network':
      return 'No se pudo conectar al servidor. Verifica tu conexión a internet.';
    case 'authentication':
      return 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
    case 'validation':
      return error.message || 'Los datos proporcionados no son válidos.';
    case 'server':
      return 'Error del servidor. Por favor, intenta de nuevo más tarde.';
    default:
      return error.message || 'Ocurrió un error inesperado.';
  }
}
