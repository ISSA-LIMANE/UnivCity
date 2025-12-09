from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    ChambreSerializer,
    BatimentSerializer,
    UserSerializer,
    NotificationSerializer,
    DossierSerializer,
    LoginSerializer,
    DelaisDossierSerializer,
    ReglementSerializer
)

from ..models import (
    Batiment,
    Chambre,
    Notifications,
    Dossier,
    Reglement,
    DelaisDossier
)

User = get_user_model()


class LoginView(TokenObtainPairView):
    """Vue pour l'authentification des utilisateurs."""
    serializer_class = LoginSerializer
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)

        try:
            serializer.is_valid(raise_exception=True)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        user_data = UserSerializer(serializer.user, context={'request': request}).data
        data['user'] = user_data

        return Response(data, status=status.HTTP_200_OK)


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les utilisateurs."""
    serializer_class = UserSerializer
    queryset = User.objects.all()
    
    @action(methods=['GET'], detail=True, url_path='dossier')
    def get_user_dossier(self, request, pk=None):
        """
        Récupère le dossier associé à un utilisateur spécifique.
        
        URL: /users/{id}/dossier/
        """
        try:
            user = get_object_or_404(User, pk=pk)
            dossier_instance = user.dossier_soumis
            serializer = DossierSerializer(dossier_instance)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Dossier.DoesNotExist:
            return Response(
                {"detail": "Cet utilisateur n'a pas soumis de dossier."},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"detail": "Une erreur interne s'est produite.", "error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ChambreViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les chambres (lecture seule)."""
    serializer_class = ChambreSerializer
    queryset = Chambre.objects.all()
    
    def get_permissions(self):
        """Autorise uniquement la lecture."""
        if self.action in ['list', 'retrieve']:
            return []
        return super().get_permissions()
    
    def get_allowed_methods(self):
        return ['GET', 'HEAD', 'OPTIONS']


class BatimentViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les bâtiments (lecture seule)."""
    serializer_class = BatimentSerializer
    queryset = Batiment.objects.all()
    
    def get_permissions(self):
        """Autorise uniquement la lecture."""
        if self.action in ['list', 'retrieve']:
            return []
        return super().get_permissions()
    
    def get_allowed_methods(self):
        return ['GET', 'HEAD', 'OPTIONS']


class NotificationsViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les notifications."""
    serializer_class = NotificationSerializer
    queryset = Notifications.objects.all()


class DossierViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les dossiers."""
    serializer_class = DossierSerializer
    
    def get_queryset(self):
        """Retourne les dossiers appropriés selon le contexte."""
        return Dossier.objects.select_related('etudiant_object').order_by('-date_candidature')
    
    def list(self, request, *args, **kwargs):
        """Liste les dossiers acceptés avec les informations complètes des utilisateurs."""
        try:
            # Récupère les dossiers acceptés
            dossiers = self.get_queryset().filter(statut=True)
            serializer = self.get_serializer(dossiers, many=True)
            
            # Formate la réponse
            result = [
                {
                    "id": dossier['id'],
                    "info_dossier": {
                        "date_candidature": dossier['date_candidature'],
                        "statut": dossier['statut'],
                        "documents": dossier['documents']
                    },
                    "user_info": dossier['etudiant_object']
                }
                for dossier in serializer.data
            ]
            
            return Response(result, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def create(self, request, *args, **kwargs):
        """Crée un nouveau dossier."""
        serializer = self.get_serializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DelaisDossierViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les délais des dossiers (lecture seule)."""
    serializer_class = DelaisDossierSerializer
    queryset = DelaisDossier.objects.all()
    
    def get_permissions(self):
        """Autorise uniquement la lecture."""
        if self.action in ['list', 'retrieve']:
            return []
        return super().get_permissions()
    
    def get_allowed_methods(self):
        return ['GET', 'HEAD', 'OPTIONS']


class ReglementViewSet(viewsets.ModelViewSet):
    """ViewSet pour gérer les règlements."""
    serializer_class = ReglementSerializer
    queryset = Reglement.objects.all()