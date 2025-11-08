from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import IntegrityError
from .serializers import UserSerializer, LoginSerializer, RegisterSerializer
from .models import UserProfile


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """User registration endpoint"""
    print(f"📝 Registration attempt - Raw data: {request.data}")
    print(f"📝 Registration attempt - Data type: {type(request.data)}")
    print(f"📝 Registration attempt - Data keys: {list(request.data.keys()) if hasattr(request.data, 'keys') else 'No keys'}")
    
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        print(f"✅ Registration data is valid")
        try:
            user = serializer.save()
            print(f"✅ User created successfully: {user.username} (ID: {user.id})")
            print(f"📧 User email: {user.email}")
            print(f"🔑 User is_active: {user.is_active}")
            
            # Check if profile was created
            try:
                profile = user.profile
                print(f"👤 User profile created: {profile.role} in {profile.department}")
            except Exception as e:
                print(f"❌ Profile error: {e}")
            
            refresh = RefreshToken.for_user(user)
            print(f"🎫 Tokens generated successfully")
            return Response({
                'message': 'Utilisateur créé avec succès',
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }, status=status.HTTP_201_CREATED)
        except IntegrityError as e:
            print(f"❌ Integrity error: {e}")
            if 'username' in str(e):
                return Response({
                    'error': 'Ce nom d\'utilisateur existe déjà. Veuillez en choisir un autre.'
                }, status=status.HTTP_400_BAD_REQUEST)
            elif 'email' in str(e):
                return Response({
                    'error': 'Cette adresse e-mail existe déjà. Veuillez utiliser une autre adresse.'
                }, status=status.HTTP_400_BAD_REQUEST)
            else:
                return Response({
                    'error': 'Erreur lors de la création du compte. Veuillez réessayer.'
                }, status=status.HTTP_400_BAD_REQUEST)
    else:
        print(f"❌ Registration validation failed: {serializer.errors}")
        print(f"❌ Validation errors details: {serializer.errors}")
        # Return detailed validation errors
        errors = {}
        for field, error_list in serializer.errors.items():
            if field == 'non_field_errors':
                errors['general'] = error_list
            else:
                errors[field] = error_list
        
        return Response({
            'error': 'Veuillez corriger les erreurs dans le formulaire.',
            'field_errors': errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """User login endpoint"""
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        username_or_email = serializer.validated_data['username']
        password = serializer.validated_data['password']
        
        print(f"🔐 Login attempt - Input: {username_or_email}")
        
        # Check if input is an email
        if '@' in username_or_email:
            try:
                user_obj = User.objects.get(email=username_or_email)
                username_to_authenticate = user_obj.username
                print(f"📧 Email found - Username: {username_to_authenticate}")
            except User.DoesNotExist:
                username_to_authenticate = None
                print(f"❌ Email not found: {username_or_email}")
        else:
            username_to_authenticate = username_or_email
            print(f"👤 Username login: {username_to_authenticate}")
            
        # Authenticate with username
        if username_to_authenticate:
            user = authenticate(username=username_to_authenticate, password=password)
            print(f"🔑 Authentication result: {'✅ Success' if user else '❌ Failed'}")
        else:
            user = None
            print("❌ No username to authenticate with")
        
        if user:
            refresh = RefreshToken.for_user(user)
            print(f"✅ Login successful for user: {user.username}")
            return Response({
                'message': 'Login successful',
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }, status=status.HTTP_200_OK)
        else:
            print(f"❌ Login failed - Invalid credentials")
            return Response({
                'error': 'Nom d\'utilisateur ou mot de passe incorrect. Veuillez vérifier vos informations de connexion.'
            }, status=status.HTTP_401_UNAUTHORIZED)
    else:
        print(f"❌ Login validation failed: {serializer.errors}")
        return Response({
            'error': 'Veuillez fournir un nom d\'utilisateur et un mot de passe valides.'
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """User logout endpoint"""
    try:
        refresh_token = request.data.get('refresh_token')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({
            'message': 'Déconnexion réussie'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Token invalide'
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    """Get current user profile"""
    user = request.user
    try:
        profile = UserProfile.objects.get(user=user)
        return Response({
            'user': UserSerializer(user).data,
            'profile': {
                'phone': profile.phone,
                'role': profile.role,
                'department': profile.department,
            }
        }, status=status.HTTP_200_OK)
    except UserProfile.DoesNotExist:
        return Response({
            'user': UserSerializer(user).data,
            'profile': {
                'phone': None,
                'role': 'USER',
                'department': 'OTHER',
            }
        }, status=status.HTTP_200_OK)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """Update user profile"""
    user = request.user
    try:
        profile = UserProfile.objects.get(user=user)
        profile.phone = request.data.get('phone', profile.phone)
        profile.role = request.data.get('role', profile.role)
        profile.department = request.data.get('department', profile.department)
        profile.save()
        
        return Response({
            'message': 'Profile updated successfully',
            'profile': {
                'phone': profile.phone,
                'role': profile.role,
                'department': profile.department,
            }
        }, status=status.HTTP_200_OK)
    except UserProfile.DoesNotExist:
        # Create profile if it doesn't exist
        profile = UserProfile.objects.create(
            user=user,
            phone=request.data.get('phone', ''),
            role=request.data.get('role', 'USER'),
            department=request.data.get('department', '')
        )
        return Response({
            'message': 'Profile created successfully',
            'profile': {
                'phone': profile.phone,
                'role': profile.role,
                'department': profile.department,
            }
        }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token(request):
    """Refresh access token"""
    try:
        refresh_token = request.data.get('refresh_token')
        if refresh_token:
            token = RefreshToken(refresh_token)
            return Response({
                'access': str(token.access_token),
                'refresh': str(token),
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'error': 'Refresh token is required'
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({
            'error': 'Invalid refresh token'
        }, status=status.HTTP_401_UNAUTHORIZED)
