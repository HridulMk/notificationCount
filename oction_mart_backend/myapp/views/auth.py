# File: myapp/views/auth.py
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import login
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework_simplejwt.tokens import RefreshToken
from myapp.models import User
from myapp.serializers import (
    BuyerRegistrationSerializer, SellerRegistrationSerializer,
    AuctioneerRegistrationSerializer, LoginSerializer, UserProfileSerializer
)

class BuyerRegistrationView(generics.CreateAPIView):
    serializer_class = BuyerRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        return Response({
            'message': 'Buyer registration successful! Your account is pending approval.',
            'user_id': user.id,
            'username': user.username,
            'status': 'pending'
        }, status=status.HTTP_201_CREATED)

class SellerRegistrationView(generics.CreateAPIView):
    serializer_class = SellerRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        return Response({
            'message': 'Seller registration successful! Your account is pending approval.',
            'user_id': user.id,
            'username': user.username,
            'status': 'pending'
        }, status=status.HTTP_201_CREATED)

class AuctioneerRegistrationView(generics.CreateAPIView):
    serializer_class = AuctioneerRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        return Response({
            'message': 'Auctioneer registration successful! Your account is pending approval.',
            'user_id': user.id,
            'username': user.username,
            'status': 'pending'
        }, status=status.HTTP_201_CREATED)


class CustomAuthToken(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data,
                                           context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'user_type': user.user_type,
                'approval_status': user.approval_status
            }
        })
        


from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.views.decorators.csrf import csrf_exempt
# from .serializers import LoginSerializer  # Removed duplicate and incorrect import

@csrf_exempt
@api_view(['POST'])
@permission_classes([permissions.AllowAny])  # Login shouldn't require authentication
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']

    # 🔹 Enforce role check
    user_type_from_request = request.data.get('user_type')
    if user.user_type != user_type_from_request:
        return Response(
            {"message": f"Only {user_type_from_request} accounts can login here."},
            status=status.HTTP_403_FORBIDDEN
        )

    # 🔑 Get or create DRF token
    token, created = Token.objects.get_or_create(user=user)

    return Response({
        'message': 'Login successful',
        'token': token.key,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'user_type': user.user_type,
            'approval_status': user.approval_status
        }
    }, status=status.HTTP_200_OK)

        
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    try:
        request.user.auth_token.delete()
    except:
        pass
    return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def check_status(request):
    user = request.user
    return Response({
        'username': user.username,
        'user_type': user.user_type,
        'approval_status': user.approval_status,
        'is_active': user.is_active,
        'approved_at': user.approved_at,
        'rejection_reason': user.rejection_reason
    }, status=status.HTTP_200_OK)
