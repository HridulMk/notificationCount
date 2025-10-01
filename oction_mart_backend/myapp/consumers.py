import json
from channels.generic.websocket import AsyncWebsocketConsumer

class BiddingConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.auction_id = self.scope['url_route']['kwargs']['auction_id']
        self.room_group_name = f"auction_{self.auction_id}"

        # ✅ User is already attached by TokenAuthMiddleware
        self.user = self.scope.get("user")

        if not self.user or not self.user.is_authenticated:
            await self.close(code=4001)
            return

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
        print(f"✅ WebSocket accepted for auction {self.auction_id}, user {self.user.username}")

    async def disconnect(self, close_code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
        print(f"🔌 Disconnected WebSocket for auction {self.auction_id}, code {close_code}")

    async def receive(self, text_data):
        data = json.loads(text_data)
        bid_amount = data.get("bid")
        print(f"💰 Received bid {bid_amount} from {self.user.username}")
