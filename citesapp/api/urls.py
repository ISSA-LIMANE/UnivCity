from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    UserViewSet,
    BatimentViewSet,
    ChambreViewSet,
    NotificationsViewSet,
    DossierViewSet,
    DelaisDossierViewSet,
    ReglementViewSet,
    LoginView
)

# Configuration du routeur
router = DefaultRouter()
router.register('users', UserViewSet, basename='user')
router.register('batiments', BatimentViewSet, basename='batiment')
router.register('chambres', ChambreViewSet, basename='chambre')
router.register('dossiers', DossierViewSet, basename='dossier')
router.register('notifications', NotificationsViewSet, basename='notification')
router.register('delais', DelaisDossierViewSet, basename='delai')
router.register('reglements', ReglementViewSet, basename='reglement')

urlpatterns = [
    path('auth/login/', LoginView.as_view(), name='login'),
    path('', include(router.urls))
]