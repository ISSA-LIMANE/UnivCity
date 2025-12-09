from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.
class User(AbstractUser):
    telephone = models.CharField(max_length=15, blank=True)
    sexe = models.BooleanField(default=False)
    profile = models.ImageField(upload_to="profile", blank=True, null=True)
    date_naissance = models.DateField(blank=True, null=True)
    sexe = models.CharField(max_length=20, blank=True)
    is_etudiant = models.BooleanField(default=True)
    matricule = models.CharField(max_length=15, blank=True)
    niveau_etude = models.CharField(max_length=15, blank=True, default="L1")
    
    groups = models.ManyToManyField(
        "auth.Group",
        related_name="custom_user_groups",
        blank=True
    )
    
    user_permissions = models.ManyToManyField(
        "auth.Permission",
        related_name='custom_user_permissions',
        blank=True
    )
    
    def __str__(self):
        return self.username
    
    
    
class Chambre(models.Model):
    designation = models.CharField(max_length=50)
    capacite = models.IntegerField()
    prix = models.IntegerField()
    statut = models.BooleanField(default=False)
    details = models.TextField()
    caution = models.IntegerField(blank=True, null=True)
    date = models.DateField(auto_created=True, auto_now=True)
    image_url = models.ImageField(upload_to="chambres")
    
    # AJOUTER CETTE LIGNE :
    batiment = models.ForeignKey(
        'Batiment',  # Nom du modèle cible
        on_delete=models.CASCADE,
        related_name='chambres',  # C'est ce nom que le Serializer essaie d'appeler
        null=True, # À ajuster si la chambre doit obligatoirement avoir un bâtiment
        blank=True
    )
    
    # relation avec autre classe
    dossier_object = models.OneToOneField('Dossier', on_delete=models.SET_NULL, null=True, blank=True)
    
    def __str__(self):
        return self.designation
    
    
    
class Dossier(models.Model):
    date_candidature = models.DateField(auto_created=True, auto_now=True)
    statut = models.BooleanField(default=False)
    documents = models.FileField(default=None, null=True, blank=True, upload_to='media/fichiers')
    etudiant_object= models.OneToOneField(User, related_name='dossier_soumis', on_delete=models.SET_NULL, blank=True, null=True)
    
    
    def __str__(self):
        return f"dossier de {self.etudiant_object.username}"
    

    
class Notifications(models.Model):
    message = models.CharField(max_length=255)
    date_envoi = models.DateField(auto_created=True, auto_now=True)
    statut = models.CharField()
    auteur = models.OneToOneField(User, on_delete=models.CASCADE)


class Batiment(models.Model):
    nom_batiment = models.CharField(max_length=25)
    description_batiment = models.CharField(max_length=255)
    nombre_total_chambre = models.IntegerField(default=0)
    image_batiment = models.ImageField(upload_to='batiments', blank=True)
    
    def __str__(self):
        return self.nom_batiment
    

class Message(models.Model):
    date_envoie = models.DateField(auto_created=True, auto_now=True)
    contenu = models.CharField(max_length=255)
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sender_message")
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='receiver_message')
    

class DelaisDossier(models.Model):
    date_debut = models.DateField()
    date_fin = models.DateField()
    autre_details = models.CharField(max_length=255, blank=True, default="")
    

class Reglement(models.Model):
    fichier = models.FileField(upload_to='fichiers/', unique=True)
    derniere_modification = models.DateField(auto_created=True, auto_now=True)