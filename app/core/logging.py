"""
Structured logging configuration for AfroRisk Solutions API
"""
import json
import logging
import sys
from contextvars import ContextVar
from typing import Any, Dict

from app.core.config import settings

# Context variables for request tracing
request_context: ContextVar[Dict[str, Any]] = ContextVar('request_context', default={})


class StructuredFormatter(logging.Formatter):
    """JSON formatter for structured logging"""
    
    def format(self, record: logging.LogRecord) -> str:
        log_entry = {
            "timestamp": self.formatTime(record),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }
        
        # Add context variables
        context = request_context.get({})
        if context:
            log_entry.update(context)
        
        # Add extra fields
        if hasattr(record, 'extra'):
            log_entry.update(record.extra)
        
        # Add exception info if present
        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)
        
        return json.dumps(log_entry, default=str)


class ContextLoggerAdapter(logging.LoggerAdapter):
    """Logger adapter that adds context variables"""
    
    def contextvars(self, **kwargs):
        """Context manager to set context variables"""
        return ContextManager(kwargs)
    
    def process(self, msg, kwargs):
        # Add context variables to extra
        context = request_context.get({})
        if 'extra' not in kwargs:
            kwargs['extra'] = {}
        kwargs['extra'].update(context)
        return msg, kwargs


class ContextManager:
    """Context manager for setting request context"""
    
    def __init__(self, context_vars: Dict[str, Any]):
        self.context_vars = context_vars
        self.previous_context = None
    
    def __enter__(self):
        self.previous_context = request_context.get({})
        new_context = {**self.previous_context, **self.context_vars}
        request_context.set(new_context)
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        request_context.set(self.previous_context)


def setup_logging():
    """Configure structured logging"""
    
    # Set log level based on environment
    log_level = logging.DEBUG if settings.DEBUG else logging.INFO
    
    # Create formatter
    formatter = StructuredFormatter()
    
    # Configure root logger
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)
    
    # Remove existing handlers
    for handler in root_logger.handlers[:]:
        root_logger.removeHandler(handler)
    
    # Add console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    console_handler.setFormatter(formatter)
    root_logger.addHandler(console_handler)
    
    # Configure specific loggers
    logging.getLogger("uvicorn").setLevel(logging.WARNING)
    logging.getLogger("fastapi").setLevel(logging.INFO)
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
    
    # Create application logger
    logger = logging.getLogger("afrorisk")
    logger.setLevel(log_level)
    
    return ContextLoggerAdapter(logger, {})


# Export a pre-configured logger
logger = setup_logging()