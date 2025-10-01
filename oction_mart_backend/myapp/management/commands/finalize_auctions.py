from django.core.management.base import BaseCommand
from django.utils import timezone
from myapp.models import AuctionItem
from myapp.services import finalize_auction

class Command(BaseCommand):
    help = "Finalize auctions that have ended"

    def handle(self, *args, **kwargs):
        now = timezone.now()
        auctions_to_finalize = AuctionItem.objects.filter(
            auction_end__lte=now,
            is_auction_completed=False
        )

        for auction in auctions_to_finalize:
            finalize_auction(auction)
            self.stdout.write(self.style.SUCCESS(f"Finalized auction: {auction.title}"))
