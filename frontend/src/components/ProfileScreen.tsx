import { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { CertificateList } from './CertificateGenerator';
import { ReviewList, ReviewForm } from './ReviewSystem';
import { AvailabilityCalendar } from './AvailabilityCalendar';
import { Calendar, MapPin, Mail, Phone, Edit, Camera, Settings, Bell, Shield, LogOut, User, Building, Globe, Clock, Star, Award, MessageSquare } from 'lucide-react';

interface ProfileScreenProps {
  userType: 'volunteer' | 'ngo';
}

export function ProfileScreen({ userType }: ProfileScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState<any>(null);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        // Primero obtenemos info básica del token
        const me = await apiRequest('/auth/me');
        if (!mounted) return;

        if (me.role === 'volunteer') {
          const v = await apiRequest('/volunteers/me');
          if (!mounted) return;
          setProfile(v);
        } else if (me.role === 'ong') {
          const o = await apiRequest('/orgs/me');
          if (!mounted) return;
          setProfile(o);
        } else {
          setProfile(me);
        }
      } catch (err) {
        console.error('No se pudo cargar el perfil:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, []);

  const handleStartEdit = () => {
    // Inicializar formData desde profile
    setFormData(profile);
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      if (!formData) return;
      if (userType === 'volunteer') {
        // Only send allowed fields for UpdateVolunteerDto
        const payload: any = {};
        if (formData.name) payload.name = formData.name;
        if (formData.lastName) payload.lastName = formData.lastName;
        if (formData.phone) payload.phone = formData.phone;
        if (formData.skills) payload.skills = typeof formData.skills === 'string' ? formData.skills : (Array.isArray(formData.skills) ? formData.skills.join(', ') : String(formData.skills));
        if (formData.availability) payload.availability = typeof formData.availability === 'string' ? formData.availability : JSON.stringify(formData.availability);

        const updated = await apiRequest('/volunteers/me', { method: 'PUT', body: JSON.stringify(payload) });
        setProfile(updated);
      } else {
        // Org update: map form fields to UpdateOrgDto
        const payload: any = {};
        if (formData.organizationName) payload.name = formData.organizationName;
        if (formData.mission) payload.description = formData.mission;
        if (formData.phone) payload.phone = formData.phone;
        if (formData.website) payload.website = formData.website;
        if (formData.address) payload.city = formData.address;
        if (formData.country) payload.country = formData.country;

        const updated = await apiRequest('/orgs/me', { method: 'PUT', body: JSON.stringify(payload) });
        setProfile(updated);
      }
      setIsEditing(false);
      alert('Perfil actualizado exitosamente');
    } catch (err: any) {
      console.error('Error guardando perfil:', err);
      alert(err?.message || 'Error al guardar el perfil');
    }
  };

  if (loading) {
    return <div>Cargando perfil...</div>;
  }

  // fallback con valores por defecto para evitar campos vacíos
  const defaults = {
    name: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
    joinDate: '',
    totalHours: 0,
    eventsCompleted: 0,
    points: 0,
    interests: [],
    availability: {
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false
    },
    preferredTimes: [],
    skills: [],
    emergencyContact: { name: '', phone: '', relation: '' },
    // ONG defaults
    organizationName: '',
    website: '',
    address: '',
    mission: '',
    eventsCreated: 0,
    totalVolunteers: 0,
    rating: 0,
    areas: [],
    contactPerson: { name: '', position: '', email: '' }
  };

  const safeProfile = { ...defaults, ...(profile || {}) };

  const getInitials = () => {
    const source = userType === 'volunteer' ? (safeProfile.name || safeProfile.email || '') : (safeProfile.organizationName || safeProfile.email || '');
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return userType === 'volunteer' ? 'U' : 'O';
    if (parts.length === 1) return parts[0].slice(0,2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
              <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary text-white text-xl">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <button className="absolute -bottom-1 -right-1 p-1 bg-primary rounded-full text-white">
                  <Camera className="h-3 w-3" />
                </button>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">
                    {userType === 'volunteer' ? safeProfile.name : safeProfile.organizationName}
                  </h2>
                  <p className="text-muted-foreground">
                    {userType === 'volunteer' ? safeProfile.location : 'Organización sin fines de lucro'}
                  </p>
                </div>
                <Button
                  variant={isEditing ? "default" : "outline"}
                  onClick={isEditing ? handleSave : handleStartEdit}
                >
                  {isEditing ? (
                    'Guardar cambios'
                  ) : (
                    <>
                      <Edit className="h-4 w-4 mr-2" />
                      Editar perfil
                    </>
                  )}
                </Button>
              </div>
              
              <div className="mt-2">
                <p className="text-sm text-muted-foreground">
                  {userType === 'volunteer' ? safeProfile.bio : safeProfile.mission}
                </p>
              </div>

              <div className="flex items-center space-x-6 mt-4">
                {userType === 'volunteer' ? (
                  <>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-primary">{safeProfile.points}</div>
                      <div className="text-xs text-muted-foreground">Puntos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-primary">{safeProfile.eventsCompleted}</div>
                      <div className="text-xs text-muted-foreground">Eventos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-primary">{safeProfile.totalHours}h</div>
                      <div className="text-xs text-muted-foreground">Horas</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-primary">{safeProfile.eventsCreated}</div>
                      <div className="text-xs text-muted-foreground">Eventos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-primary">{safeProfile.totalVolunteers}</div>
                      <div className="text-xs text-muted-foreground">Voluntarios</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                        <span className="text-lg font-semibold text-primary">{safeProfile.rating}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">Rating</div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-1" />
            Perfil
          </TabsTrigger>
          {userType === 'volunteer' && (
            <>
              <TabsTrigger value="certificates">
                <Award className="h-4 w-4 mr-1" />
                Certificados
              </TabsTrigger>
              <TabsTrigger value="reviews">
                <MessageSquare className="h-4 w-4 mr-1" />
                Reseñas
              </TabsTrigger>
              <TabsTrigger value="availability">
                <Calendar className="h-4 w-4 mr-1" />
                Disponibilidad
              </TabsTrigger>
            </>
          )}
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-1" />
            Ajustes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6 space-y-6">
          {userType === 'volunteer' ? (
            <>
              {/* Información Personal */}
              <Card>
                <CardHeader>
                  <CardTitle>Información Personal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nombre completo</Label>
                      <Input
                        id="name"
                        value={isEditing ? (formData?.name || '') : (safeProfile.name || '')}
                        disabled={!isEditing}
                        className={isEditing ? '' : 'bg-muted'}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        value={isEditing ? (formData?.email || '') : (safeProfile.email || '')}
                        disabled={!isEditing}
                        className={isEditing ? '' : 'bg-muted'}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Teléfono</Label>
                      <Input
                        id="phone"
                        value={isEditing ? (formData?.phone || '') : (safeProfile.phone || '')}
                        disabled={!isEditing}
                        className={isEditing ? '' : 'bg-muted'}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Ubicación</Label>
                      <Input
                        id="location"
                        value={isEditing ? (formData?.location || '') : (safeProfile.location || '')}
                        disabled={!isEditing}
                        className={isEditing ? '' : 'bg-muted'}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Biografía</Label>
                      <Textarea
                        id="bio"
                        value={isEditing ? (formData?.bio || '') : (safeProfile.bio || '')}
                        disabled={!isEditing}
                        className={isEditing ? '' : 'bg-muted'}
                        rows={3}
                        onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Intereses */}
              <Card>
                <CardHeader>
                  <CardTitle>Áreas de Interés</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(safeProfile.interests || []).map((interest) => (
                      <Badge key={interest} variant="secondary">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                  {isEditing && (
                    <Button variant="outline" size="sm" className="mt-3">
                      Editar intereses
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Disponibilidad */}
              <Card>
                <CardHeader>
                  <CardTitle>Disponibilidad</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(safeProfile.availability || {}).map(([day, available]) => (
                      <div key={day} className="flex items-center justify-between">
                        <span className="capitalize">{
                          day === 'monday' ? 'Lunes' :
                          day === 'tuesday' ? 'Martes' :
                          day === 'wednesday' ? 'Miércoles' :
                          day === 'thursday' ? 'Jueves' :
                          day === 'friday' ? 'Viernes' :
                          day === 'saturday' ? 'Sábado' : 'Domingo'
                        }</span>
                        <Switch checked={available} disabled={!isEditing} />
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Horarios preferidos</Label>
                    <div className="flex space-x-2">
                      {(safeProfile.preferredTimes || []).map((time) => (
                        <Badge key={time} variant="outline">
                          {time}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contacto de Emergencia */}
              <Card>
                <CardHeader>
                  <CardTitle>Contacto de Emergencia</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergency-name">Nombre</Label>
                    <Input
                      id="emergency-name"
                      value={safeProfile.emergencyContact?.name}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergency-phone">Teléfono</Label>
                    <Input
                      id="emergency-phone"
                      value={safeProfile.emergencyContact?.phone}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergency-relation">Relación</Label>
                    <Input
                      id="emergency-relation"
                      value={safeProfile.emergencyContact?.relation}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                    />
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              {/* Información de la Organización */}
              <Card>
                <CardHeader>
                  <CardTitle>Información de la Organización</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="org-name">Nombre de la organización</Label>
                    <Input
                      id="org-name"
                      value={isEditing ? (formData?.organizationName || '') : (safeProfile.organizationName || '')}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                      onChange={(e) => setFormData(prev => ({ ...prev, organizationName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-email">Email</Label>
                    <Input
                      id="org-email"
                      value={isEditing ? (formData?.email || '') : (safeProfile.email || '')}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-website">Sitio web</Label>
                    <Input
                      id="org-website"
                      value={isEditing ? (formData?.website || '') : (safeProfile.website || '')}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                      onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-address">Dirección</Label>
                    <Input
                      id="org-address"
                      value={isEditing ? (formData?.address || '') : (safeProfile.address || '')}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-mission">Misión</Label>
                    <Textarea
                      id="org-mission"
                      value={isEditing ? (formData?.mission || '') : (safeProfile.mission || '')}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                      rows={3}
                      onChange={(e) => setFormData(prev => ({ ...prev, mission: e.target.value }))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Áreas de Trabajo */}
              <Card>
                <CardHeader>
                  <CardTitle>Áreas de Trabajo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(safeProfile.areas || []).map((area) => (
                      <Badge key={area} variant="secondary">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Persona de Contacto */}
              <Card>
                <CardHeader>
                  <CardTitle>Persona de Contacto</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Nombre</Label>
                    <Input
                      id="contact-name"
                      value={safeProfile.contactPerson?.name}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-position">Cargo</Label>
                    <Input
                      id="contact-position"
                      value={safeProfile.contactPerson?.position}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Email</Label>
                    <Input
                      id="contact-email"
                      value={safeProfile.contactPerson?.email}
                      disabled={!isEditing}
                      className={isEditing ? '' : 'bg-muted'}
                    />
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {userType === 'volunteer' && (
          <>
            <TabsContent value="certificates" className="mt-6">
              <CertificateList certificates={[
                {
                  id: '1',
                  volunteerName: 'María González',
                  volunteerEmail: 'maria@email.com',
                  eventTitle: 'Limpieza de Playa Pocitos',
                  eventDate: '15 Oct 2024',
                  eventLocation: 'Playa Pocitos, Montevideo',
                  organizationName: 'EcoUruguay',
                  hoursCompleted: 4,
                  certificateType: 'participation',
                  issueDate: '16 Oct 2024',
                  certificateNumber: 'RVA-2024-001'
                },
                {
                  id: '2',
                  volunteerName: 'María González',
                  volunteerEmail: 'maria@email.com',
                  eventTitle: 'Plantación Comunitaria Parque Batlle',
                  eventDate: '22 Sep 2024',
                  eventLocation: 'Parque Batlle, Montevideo',
                  organizationName: 'Verde Futuro',
                  hoursCompleted: 6,
                  certificateType: 'leadership',
                  issueDate: '23 Sep 2024',
                  certificateNumber: 'RVA-2024-002'
                }
              ]} />
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Mis Reseñas</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Comparte tu experiencia para ayudar a otros voluntarios
                    </p>
                  </CardHeader>
                </Card>

                <ReviewList reviews={[
                  {
                    id: '1',
                    volunteerId: 'vol1',
                    volunteerName: 'María González',
                    eventId: 'evt1',
                    eventTitle: 'Limpieza de Playa Pocitos',
                    organizationName: 'EcoUruguay',
                    rating: 5,
                    comment: 'Excelente organización, muy buena coordinación y materiales de calidad. El ambiente fue muy colaborativo.',
                    date: '16 Oct 2024',
                    likes: 12,
                    isHelpful: true
                  }
                ]} />

                {/* Formulario para nueva reseña */}
                <ReviewForm
                  eventTitle="Taller de Reciclaje Comunitario"
                  organizationName="Recicla Montevideo"
                  onSubmit={(reviewData) => {
                    console.log('Nueva reseña:', reviewData);
                  }}
                />
              </div>
            </TabsContent>

            <TabsContent value="availability" className="mt-6">
              <AvailabilityCalendar />
            </TabsContent>
          </>
        )}

        <TabsContent value="settings" className="mt-6 space-y-6">
          {/* Notificaciones */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notificaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Notificaciones push</h4>
                  <p className="text-sm text-muted-foreground">Recibir notificaciones en el dispositivo</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Nuevos eventos</h4>
                  <p className="text-sm text-muted-foreground">Alertas sobre nuevos eventos</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Recordatorios</h4>
                  <p className="text-sm text-muted-foreground">Recordatorios de eventos próximos</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Actualizaciones de la comunidad</h4>
                  <p className="text-sm text-muted-foreground">Novedades del foro y logros</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>

          {/* Privacidad */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Privacidad
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Perfil público</h4>
                  <p className="text-sm text-muted-foreground">Otros usuarios pueden ver tu perfil</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Mostrar estadísticas</h4>
                  <p className="text-sm text-muted-foreground">Mostrar puntos y logros públicamente</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Permitir mensajes directos</h4>
                  <p className="text-sm text-muted-foreground">Otros usuarios pueden contactarte</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>

          {/* Cuenta */}
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Cuenta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full">
                Cambiar contraseña
              </Button>
              
              <Button variant="outline" className="w-full">
                Descargar mis datos
              </Button>

              <Button variant="outline" className="w-full">
                Eliminar cuenta
              </Button>

              <div className="pt-4 border-t">
                <Button variant="destructive" className="w-full">
                  <LogOut className="h-4 w-4 mr-2" />
                  Cerrar sesión
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Soporte */}
          <Card>
            <CardHeader>
              <CardTitle>Soporte Técnico</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Si tienes problemas técnicos como certificados mal generados, reporta un ticket.
              </p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.open('https://aldair45612358-1765256666508.atlassian.net/jira/servicedesk/projects/SOP/customers', '_blank')}
              >
                Reportar Problema en Jira
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}