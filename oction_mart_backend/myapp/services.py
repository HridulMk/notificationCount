from django.utils import timezone
from .models import AuctionItem, Bid, AuctionReport

def finalize_auction(auction_item):
    if auction_item.is_auction_completed:
        return None

    highest_bid = Bid.objects.filter(item=auction_item).order_by("-amount").first()
    if highest_bid:
        highest_bid.is_winner = True
        highest_bid.save()
        auction_item.final_price = highest_bid.amount

    auction_item.is_auction_completed = True
    auction_item.save()

    # Create report
    if highest_bid:
        AuctionReport.objects.create(
            auction_item=auction_item,
            winner=highest_bid.buyer,
            winning_bid=highest_bid.amount,
            seller=auction_item.seller,
            auctioneer=auction_item.assigned_auctioneer,
            commission_percentage=10,
            commission_amount=(highest_bid.amount * 10 / 100)
        )
    return auction_item
