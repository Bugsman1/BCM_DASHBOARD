from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import UserProfile


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'date_joined')
        read_only_fields = ('id', 'date_joined')


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for UserProfile model"""
    class Meta:
        model = UserProfile
        fields = ('phone', 'role', 'department')


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(write_only=True, required=True)  # Removed validators temporarily
    password2 = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    department = serializers.CharField(required=False, allow_blank=True)
    
    class Meta:
        model = User
        fields = ('username', 'password', 'password2', 'email', 'first_name', 'last_name', 'phone', 'department')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password2": "Les mots de passe ne correspondent pas."})
        return attrs
    
    def create(self, validated_data):
        # Remove password2 and profile fields before creating user
        validated_data.pop('password2')
        phone = validated_data.pop('phone', '')
        department = validated_data.pop('department', 'OTHER')
        
        # Create the user (signal will create UserProfile automatically)
        user = User.objects.create_user(**validated_data)
        
        # Update the user profile with additional fields
        try:
            # Wait a moment for the signal to create the profile
            profile = user.profile
            profile.phone = phone
            profile.department = department
            profile.save()
        except UserProfile.DoesNotExist:
            # If signal failed, create profile manually
            UserProfile.objects.create(
                user=user,
                phone=phone,
                department=department
            )
        
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    username = serializers.CharField(
        required=True,
        error_messages={
            'required': 'Le nom d\'utilisateur ou l\'email est requis.',
            'blank': 'Le nom d\'utilisateur ou l\'email ne peut pas être vide.'
        }
    )
    password = serializers.CharField(
        required=True, 
        write_only=True,
        error_messages={
            'required': 'Le mot de passe est requis.',
            'blank': 'Le mot de passe ne peut pas être vide.'
        }
    )


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user profile"""
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ('user', 'phone', 'role', 'department')
    
    def update(self, instance, validated_data):
        instance.phone = validated_data.get('phone', instance.phone)
        instance.role = validated_data.get('role', instance.role)
        instance.department = validated_data.get('department', instance.department)
        instance.save()
        return instance 