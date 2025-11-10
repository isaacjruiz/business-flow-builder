"""Custom exceptions for the application"""


class LLMServiceError(Exception):
    """Exception raised when there's an error communicating with the LLM service"""
    
    def __init__(self, message: str = "Error communicating with LLM service", original_error: Exception = None):
        self.message = message
        self.original_error = original_error
        super().__init__(self.message)


class DiagramValidationError(Exception):
    """Exception raised when diagram validation fails"""
    
    def __init__(self, message: str = "Diagram validation failed"):
        self.message = message
        super().__init__(self.message)
