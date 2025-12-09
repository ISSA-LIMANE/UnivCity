from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model

from ..models import (
    Chambre, Notifications, Batiment, Dossier,
    DelaisDossier, Reglement
)

User = get_user_model()


class LoginSerializer(TokenObtainPairSerializer):
    """Serializer personnalisé pour l'authentification avec tokens JWT."""
    
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        return token


class UserSerializer(serializers.ModelSerializer):
    """Serializer complet pour la création et modification d'utilisateurs."""
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'telephone', 'sexe', 'date_naissance', 'matricule',
            'profile', 'password', 'niveau_etude'
        ]

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.is_active = True
        user.save()
        return user


class UserPublicSerializer(serializers.ModelSerializer):
    """Serializer simplifié pour afficher les infos de l'étudiant sans exposer les données sensibles."""
    class Meta:
        model = User
        fields = ('id', 'username', 'first_name', 'last_name', 'matricule', 'niveau_etude')


class ChambreSerializer(serializers.ModelSerializer):
    """Serializer pour les chambres avec affichage du statut."""
    statut_affichage = serializers.SerializerMethodField()

    class Meta:
        model = Chambre
        fields = '__all__'
        
    def get_statut_affichage(self, obj):
        return "Occupée" if obj.statut else "Disponible"


class BatimentSerializer(serializers.ModelSerializer):
    """Serializer pour les bâtiments avec statistiques de disponibilité des chambres."""
    total_chambres = serializers.SerializerMethodField()
    chambres_disponibles = serializers.SerializerMethodField()
    chambres_occupees = serializers.SerializerMethodField()

    class Meta:
        model = Batiment
        fields = '__all__'

    def get_total_chambres(self, obj):
        return obj.chambres.count()

    def get_chambres_disponibles(self, obj):
        return obj.chambres.filter(statut=False).count()
    
    def get_chambres_occupees(self, obj):
        return obj.chambres.filter(statut=True).count()


class DossierSerializer(serializers.ModelSerializer):
    """Serializer pour les dossiers avec détails de l'étudiant associé."""
    # Affichage des détails de l'étudiant (Lecture seule)
    etudiant_object = UserPublicSerializer(read_only=True) 
    
    # Pour la création/modification, on reçoit l'ID de l'étudiant (Écriture seule)
    etudiant_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), 
        source='etudiant_object', 
        write_only=True,
        required=False
    )

    class Meta:
        model = Dossier
        fields = (
            'id', 'date_candidature', 'statut', 'documents', 
            'etudiant_object', 'etudiant_id'
        )
        read_only_fields = ('date_candidature',)


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer pour les notifications avec détails de l'auteur."""
    auteur_detail = UserPublicSerializer(source='auteur', read_only=True)
    
    class Meta:
        model = Notifications
        fields = '__all__'


class ReglementSerializer(serializers.ModelSerializer):
    """Serializer pour les règlements."""
    class Meta:
        model = Reglement
        fields = '__all__'


class DelaisDossierSerializer(serializers.ModelSerializer):
    """Serializer pour les délais des dossiers avec statistiques globales."""
    statistiques_globales = serializers.SerializerMethodField()
    
    class Meta:
        model = DelaisDossier
        fields = '__all__'

    def get_statistiques_globales(self, obj):
        """Calcule et retourne les statistiques générales pour le Dashboard."""
        try:
            # Stats des Chambres
            nbr_c_total = Chambre.objects.count()
            nbr_c_occupees = Chambre.objects.filter(statut=True).count()
            nbr_c_disponibles = Chambre.objects.filter(statut=False).count()
            
            # Stats des Bâtiments
            nbr_b = Batiment.objects.count()
            
            # Stats des Dossiers (True = Accepté)
            nbr_d_total = Dossier.objects.count()
            nbr_d_accepte = Dossier.objects.filter(statut=True).count()
            
            return {
                "chambres_total": nbr_c_total,
                "chambres_occupees": nbr_c_occupees,
                "chambres_disponibles": nbr_c_disponibles,
                "batiments_total": nbr_b,
                "dossiers_total": nbr_d_total,
                "dossiers_acceptes": nbr_d_accepte,
            }
        
        except Exception as e:
            return {
                "erreur": str(e),
                "statistiques_disponibles": False
            }