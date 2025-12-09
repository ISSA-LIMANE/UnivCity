from django.contrib import admin
from .models import (
    Batiment,
    Chambre,
    Notifications,
    Dossier,
    Message,
    User,
    DelaisDossier,
    Reglement
)

# Register your models here.
class RegelementAdmin(admin.ModelAdmin):
    list_display = ['id', 'fichier', 'derniere_modification']
class BatimentAdmin(admin.ModelAdmin):
    list_display = ['id', 'nom_batiment', 'description_batiment']
    

class ChambreAdmin(admin.ModelAdmin):
    list_display = ['id', 'designation', 'capacite', 'prix', 'statut', 'statut', 'details', 'date', 'dossier_object', 'caution']   

class UserAdmin (admin.ModelAdmin):
    list_display = ['id', 'telephone', 'sexe', 'username', 'email',]

class NotificationsAdmin (admin.ModelAdmin):
    list_display = ['id', 'message', 'date_envoi', 'statut', 'auteur']
    
class DossierAdmin (admin.ModelAdmin):
    list_display = ['id', 'date_candidature', 'statut', 'documents', 'etudiant_object']


class DelaisAdmin(admin.ModelAdmin):
    list_display = ['id', 'date_debut', 'date_fin', 'autre_details']
       
admin.site.register(User, UserAdmin)
admin.site.register(Batiment, BatimentAdmin)
admin.site.register(Chambre, ChambreAdmin)
admin.site.register(Notifications)
admin.site.register(Dossier)
admin.site.register(Message)
admin.site.register(DelaisDossier, DelaisAdmin)
admin.site.register(Reglement, RegelementAdmin)