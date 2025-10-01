# myapp/urls.py
from django.urls import path
from myapp import views
from myapp.views.notification_views import (
    NotificationViewSet
)
from myapp.views.watchlist_views import (
    WatchlistListView,
    WatchlistAddView,
    WatchlistRemoveView
)
from myapp.views.auth import CustomAuthToken, logout_view, check_status, UserProfileView
from myapp.views.auctioneer import (
    reject_bid, approve_bid, finalize_auction,
    ApprovedAuctioneersListView,
    pending_items_for_approval, approve_item, reject_item, schedule_auction
)
from myapp.views.reports import end_auction, AuctionReportListView, AuctionReportDetailView
from myapp.views_backup import BuyerRegistrationView, SellerRegistrationView, AuctioneerRegistrationView
from myapp.views.auctions import (
    featured_auctions,
    AuctionListView, AuctionDetailView, AuctionReviewDetailView,
    auctions_by_category, auction_bids, AuctionReviewUpdateView, AuctionView
)
from myapp.views.dashboard_view import SellerDashboardView, SellerDashboardCSVView, BuyerDashboardView
from rest_framework.routers import DefaultRouter


# Map NotificationViewSet actions
notification_viewset = NotificationViewSet.as_view({
    'get': 'list',    # List all notifications for authenticated user
    'post': 'create', # Create a new notification
})
notification_buyer = NotificationViewSet.as_view({
    'get': 'retrieve', # List notifications for a buyer
})
notification_seller = NotificationViewSet.as_view({
    'get': 'retrieve', # List notifications for a seller
})

urlpatterns = [
    # --------- AUTH ----------
    path('auth/register/buyer/', views.BuyerRegistrationView.as_view(), name='buyer-register'),
    path('auth/register/seller/', views.SellerRegistrationView.as_view(), name='seller-register'),
    path('auth/register/auctioneer/', views.AuctioneerRegistrationView.as_view(), name='auctioneer-register'),
    path('auth/login/', CustomAuthToken.as_view(), name='login'),
    path('auth/logout/', logout_view, name='logout'),
    path('auth/profile/', UserProfileView.as_view(), name='profile'),
    path('auth/status/', check_status, name='check-status'),

    # --------- ADMIN ----------
    path('admin/users/pending/', views.PendingUsersView.as_view(), name='pending-users'),
    path('admin/users/all/', views.AllUsersView.as_view(), name='all-users'),
    path('admin/users/<int:user_id>/approve/', views.approve_user, name='approve-user'),
    path('admin/users/<int:user_id>/reject/', views.reject_user, name='reject-user'),
    path('admin/dashboard/', views.admin_dashboard, name='admin-dashboard'),

    # --------- BUYER ----------
    path('buyer/<int:buyer_id>/dashboard/', BuyerDashboardView.as_view(), name='buyer-dashboard'),
    path('buyer/bids/place/<int:item_id>/', views.PlaceBidView.as_view(), name='place-bid'),
    path('buyer/bids/history/<int:auction_id>/', views.BidHistoryView.as_view(), name='bid-history'),
    path('buyer/bids/won/', views.BuyerWonItemsView.as_view(), name='won-items'),

    # --------- SELLER ----------
    path('seller/items/', views.SellerAuctionItemListView.as_view(), name='seller-items'),
    path('seller/items/add/', views.SellerAuctionItemCreateView.as_view(), name='seller-item-add'),
    path('seller/items/<int:pk>/', views.SellerAuctionItemDetailView.as_view(), name='seller-item-detail'),
    path('seller/<int:seller_id>/dashboard/', SellerDashboardView.as_view(), name='seller-dashboard'),
    path('seller/<int:seller_id>/dashboard/csv/', SellerDashboardCSVView.as_view(), name='seller-dashboard-csv'),

    # --------- AUCTIONEER ----------
    path('auctioneers/approved/', ApprovedAuctioneersListView.as_view(), name='approved-auctioneers'),
    path('auctioneer/items/', views.auctioneer_items, name='auctioneer-items'),
    path('auctioneer/items/pending/', pending_items_for_approval, name='pending-auction-items'),
    path('auctioneer/items/<int:item_id>/approve/', approve_item, name='approve-auction-item'),
    path('auctioneer/items/<int:item_id>/reject/', reject_item, name='reject-auction-item'),
    path('auctioneer/items/<int:item_id>/schedule/', schedule_auction, name='schedule-auction'),
    path('auctioneer/bid/<int:bid_id>/approve/', approve_bid, name='approve-bid'),
    path('auctioneer/bid/<int:bid_id>/reject/', reject_bid, name='reject-bid'),
    path('auctioneer/finalize/<int:item_id>/', finalize_auction, name='finalize-auction'),

    # --------- AUCTIONS ----------
    path('auctions/', AuctionView.as_view(), name='auction-list'),
    path('auctions/review/<int:pk>/', AuctionReviewDetailView.as_view(), name='auction-review-detail'),
    path('auctions/review/up/<int:pk>/', AuctionReviewUpdateView.as_view(), name='auction-review-update'),
    path('auctions/<int:auction_id>/end/', end_auction, name='end-auction'),
    path('auctions/<int:pk>/', AuctionDetailView.as_view(), name='auction-detail'),
    path('auctions/featured/', featured_auctions, name='featured-auctions'),
    path('auctions/category/<str:category>/', auctions_by_category, name='auctions-by-category'),
    path('auctions/<int:auction_id>/bids/', auction_bids, name='auction-bids'),

    # --------- REPORTS ----------
    path('reports/', AuctionReportListView.as_view(), name='auction-report-list'),
    path('auction-report/<int:auction_id>/', AuctionReportDetailView.as_view(), name='auction-report-detail'),

    # --------- WATCHLIST ----------
    path('buyer/<int:buyer_id>/watchlist/', WatchlistListView.as_view(), name='buyer-watchlist'),
    path('watchlist/<int:item_id>/add/', WatchlistAddView.as_view(), name='watchlist-add'),
    path('buyer/<int:buyer_id>/watchlist/<int:item_id>/remove/', WatchlistRemoveView.as_view(), name='buyer-watchlist-remove'),

    # --------- NOTIFICATIONS ----------
    path('buyer/<int:buyer_id>/notifications/', notification_buyer, name='buyer-notifications'),
    path('buyer/<int:buyer_id>/notifications/mark-as-read/', NotificationViewSet.as_view({'patch': 'mark_as_read'}), name='buyer-notifications-mark-as-read'),
    path('seller/<int:seller_id>/notifications/', notification_seller, name='seller-notifications'),
    path('seller/<int:seller_id>/notifications/mark-as-read/', NotificationViewSet.as_view({'patch': 'mark_as_read'}), name='seller-notifications-mark-as-read'),
     path(
        'notifications/<int:user_id>/unread-count/', 
        NotificationViewSet.as_view({'get': 'unread_count'}), 
        name='notifications-unread-count'
    ),
    path('notifications/', notification_viewset, name='notification-list'),
    path('notifications/mark-all-as-read/', NotificationViewSet.as_view({'patch': 'mark_all_as_read'}), name='notification-mark-all-as-read'),
]