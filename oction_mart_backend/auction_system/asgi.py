# auction_system/asgi.py
import os
import django
from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "auction_system.settings")
django.setup()

from myapp.middleware import TokenAuthMiddleware  # custom auth
from myapp import routing

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": TokenAuthMiddleware(
        URLRouter(routing.websocket_urlpatterns)
    ),
})
