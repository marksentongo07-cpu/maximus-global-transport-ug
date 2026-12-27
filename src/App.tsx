import React, { useState, useEffect } from 'react';
import { 
  Job, 
  Transporter, 
  EscrowTransaction, 
  Dispute, 
  UserRole, 
  Currency, 
  Language, 
  Vehicle,
  ICD
} from './types';
import { 
  INITIAL_JOBS, 
  INITIAL_TRANSPORTERS, 
  INITIAL_ESCROWS, 
  INITIAL_DISPUTES 
} from './data/mockData';
import { t } from './services/i18n';
import { formatMoney } from './services/currency';
import { getStoredICDs, saveStoredICDs } from './services/icdService';
import { Navbar } from './components/Navbar';
import { Logo } from './components/Logo';
import { LiveTransportMap } from './components/Map/LiveTransportMap';
import { ClientDashboard } from './components/Client/ClientDashboard';
import { TransporterDashboard } from './components/Transporter/TransporterDashboard';
import { SuperAdminDashboard } from './components/Admin/SuperAdminDashboard';
import { ServicesMarketplace } from './components/Services/ServicesMarketplace';
import { ICDsAndWarehousesPage } from './components/ICD/ICDsAndWarehousesPage';
import { ManageICDsModal } from './components/Admin/ManageICDsModal';
import { NegotiationChatModal } from './components/Modals/NegotiationChatModal';
import { EscrowPaymentModal } from './components/Modals/EscrowPaymentModal';
import { ProofOfDeliveryModal } from './components/Modals/ProofOfDeliveryModal';
import { InvoiceModal } from './components/Modals/InvoiceModal';
import { DisputeModal } from './components/Modals/DisputeModal';
import { KYCModal } from './components/Modals/KYCModal';
import { LegalDisclaimerModal } from './components/Modals/LegalDisclaimerModal';
import { PostJobModal } from './components/Client/PostJobModal';
import { FuelEfficientRouteModal } from './components/Modals/FuelEfficientRouteModal';
import { DualHeroCards } from './components/Home/DualHeroCards';
import { ClientPostCargoModal } from './components/Modals/ClientPostCargoModal';
import { TransporterRegisterModal } from './components/Modals/TransporterRegisterModal';
import { PricingGuidePage } from './components/Pricing/PricingGuidePage';
import { SecureAdminPortal } from './components/Admin/SecureAdminPortal';
import { AdminAccessModal } from './components/Modals/AdminAccessModal';
import { BrandInsigniaModal } from './components/Modals/BrandInsigniaModal';
import { CustomerWalletModal } from './components/FinTech/CustomerWalletModal';
import { TutorialTooltip, TutorialTooltipData } from './components/Common/TutorialTooltip';
import { PhoneHomeHero } from './components/PhoneWeb/PhoneHomeHero';
import { PhonePostJobPage } from './components/PhoneWeb/PhonePostJobPage';
import { PhoneJobDetailsPage } from './components/PhoneWeb/PhoneJobDetailsPage';
import { SecretNegotiationRoom } from './components/PhoneWeb/SecretNegotiationRoom';
import { PwaInstallBanner } from './components/PhoneWeb/PwaInstallBanner';
import { FreightOpsHub, FreightOpsSubTab } from './components/FreightOps/FreightOpsHub';
import { ServiceProviderItem, REAL_SERVICE_PROVIDERS } from './data/serviceProvidersData';
import { 
  ShieldCheck, 
  WifiOff, 
  Truck, 
  Award, 
  CheckCircle2, 
  Navigation,
  FileText
} from 'lucide-react';

export default function App() {
  // Quota banner state for Google Maps Demo Key compliance
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Secret Route & Server-Verified Super Admin State
  const [isAdminPortalActive, setIsAdminPortalActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const p = window.location.pathname;
    return p.startsWith('/maximus-admin-2026-secure') || p.startsWith('/admin') || p.startsWith('/app/admin');
  });
  const [isServerSuperAdmin, setIsServerSuperAdmin] = useState<boolean>(false);

  // Default persona for regular users is client
  const [currentUserEmail] = useState<string>('marksentongo07@gmail.com');
  const [currentRole, setCurrentRole] = useState<UserRole>('client');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [routeJobId, setRouteJobId] = useState<string | null>(null);
  const [routeRoomId, setRouteRoomId] = useState<string | null>(null);
  const [directoryProviderId, setDirectoryProviderId] = useState<string | null>(null);
  const [opsInitialTab, setOpsInitialTab] = useState<FreightOpsSubTab>('rates');
  const [loadingRouteData, setLoadingRouteData] = useState<boolean>(false);
  const [currency, setCurrency] = useState<Currency>('UGX');
  const [language, setLanguage] = useState<Language>('en');
  const [isOffline, setIsOffline] = useState(false);

  const syncRouteFromLocation = React.useCallback((path: string, search: string) => {
    const searchParams = new URLSearchParams(search);
    if (
      path === '/admin' ||
      path.startsWith('/admin/') ||
      path === '/app/admin' ||
      path.startsWith('/app/admin/')
    ) {
      window.history.replaceState({}, '', '/maximus-admin-2026-secure');
      setIsAdminPortalActive(true);
      return;
    }
    if (path.startsWith('/maximus-admin-2026-secure')) {
      setIsAdminPortalActive(true);
      return;
    }

    setIsAdminPortalActive(false);

    if (path === '/post-job' || path.startsWith('/post-job/')) {
      setActiveTab('post_job');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else if (path.startsWith('/job/')) {
      const id = decodeURIComponent(path.replace(/^\/job\//, '').split('/')[0]);
      setRouteJobId(id || null);
      setRouteRoomId(null);
      setActiveTab('job_details');
    } else if (path.startsWith('/negotiate/')) {
      const room = decodeURIComponent(path.replace(/^\/negotiate\//, '').split('/')[0]);
      setRouteRoomId(room || null);
      setRouteJobId(null);
      setActiveTab('negotiate');
    } else if (path === '/services' || path.startsWith('/services') || path === '/directory' || path.startsWith('/directory')) {
      setDirectoryProviderId(searchParams.get('provider'));
      setActiveTab('services');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else if (path === '/gps' || path === '/radar') {
      setActiveTab('gps_radar');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else if (path === '/disputes') {
      setActiveTab('disputes');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else if (path === '/ops' || path.startsWith('/ops/')) {
      setOpsInitialTab('rates');
      setActiveTab('ops');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else if (path === '/rates' || path.startsWith('/rates/')) {
      setOpsInitialTab('rates');
      setActiveTab('ops');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else if (path === '/document-ai' || path.startsWith('/document-ai/')) {
      setOpsInitialTab('documents');
      setActiveTab('ops');
      setRouteJobId(null);
      setRouteRoomId(null);
    } else {
      if (
        path === '/super-admin' ||
        path.startsWith('/super-admin/') ||
        path === '/dashboard' ||
        path.startsWith('/dashboard/')
      ) {
        window.history.replaceState({}, '', '/');
      }
      setActiveTab('dashboard');
      setRouteJobId(null);
      setRouteRoomId(null);
    }
  }, []);

  const navigateTo = React.useCallback((path: string) => {
    const [pathname, query] = path.split('?');
    window.history.pushState({}, '', path);
    syncRouteFromLocation(pathname, query ? `?${query}` : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [syncRouteFromLocation]);

  // Check URL pathname and server-side authentication from httpOnly cookie
  useEffect(() => {
    syncRouteFromLocation(window.location.pathname, window.location.search);

    const handlePopState = () => {
      syncRouteFromLocation(window.location.pathname, window.location.search);
    };
    window.addEventListener('popstate', handlePopState);

    // Verify role server-side via /api/auth/me (never rely solely on client state)
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.authenticated && data.role === 'super_admin') {
          setIsServerSuperAdmin(true);
        } else {
          setIsServerSuperAdmin(false);
        }
      })
      .catch(() => setIsServerSuperAdmin(false));

    return () => window.removeEventListener('popstate', handlePopState);
  }, [syncRouteFromLocation]);

  // Entities (loaded with server persistence so shareable links work across browsers)
  const [icds, setIcds] = useState<ICD[]>(() => getStoredICDs());
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [transporters, setTransporters] = useState<Transporter[]>(INITIAL_TRANSPORTERS);
  const [escrows, setEscrows] = useState<EscrowTransaction[]>(INITIAL_ESCROWS);
  const [disputes, setDisputes] = useState<Dispute[]>(INITIAL_DISPUTES);

  useEffect(() => {
    setLoadingRouteData(true);
    Promise.all([
      fetch('/api/jobs').then(r => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/transporters').then(r => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([jobsData, transData]) => {
      if (jobsData?.jobs && Array.isArray(jobsData.jobs) && jobsData.jobs.length > 0) {
        setJobs(jobsData.jobs);
      }
      if (transData?.transporters && Array.isArray(transData.transporters) && transData.transporters.length > 0) {
        setTransporters(transData.transporters);
      }
      setLoadingRouteData(false);
    });
  }, []);

  // Notifications
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'New Bid Received on Job #job-ug-102',
      desc: 'Moses Ochen submitted an offer of 1,700,000 UGX for 28T Steel Rebar.',
      time: '10m ago',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Escrow Secured for Shipment #job-ug-101',
      desc: '1,250,000 UGX held safely in trust. Transporter Ronald Kato dispatched.',
      time: '45m ago',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'Vault Secured Delivery Confirmed #job-ug-103',
      desc: 'Sarah Nakitende completed 12T Dairy run. 2,115,000 UGX escrow released.',
      time: '2h ago',
      read: true,
    }
  ]);

  // Modals state
  const [activeNegotiationJob, setActiveNegotiationJob] = useState<Job | null>(null);
  const [activeEscrowJob, setActiveEscrowJob] = useState<Job | null>(null);
  const [activePODJob, setActivePODJob] = useState<Job | null>(null);
  const [activeInvoiceJob, setActiveInvoiceJob] = useState<Job | null>(null);
  const [activeDisputeJob, setActiveDisputeJob] = useState<Job | null>(null);
  const [activeDisputeRecord, setActiveDisputeRecord] = useState<Dispute | null>(null);
  const [activeEcoRouteJob, setActiveEcoRouteJob] = useState<Job | null>(null);
  const [inspectKYCTransporter, setInspectKYCTransporter] = useState<Transporter | null>(null);
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [showClientPostCargoModal, setShowClientPostCargoModal] = useState(false);
  const [showTransporterRegisterModal, setShowTransporterRegisterModal] = useState(false);
  const [tutorialTooltip, setTutorialTooltip] = useState<TutorialTooltipData | null>(null);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showAdminQuickModal, setShowAdminQuickModal] = useState(false);
  const [showBrandInsigniaModal, setShowBrandInsigniaModal] = useState(false);
  const [showCustomerWalletModal, setShowCustomerWalletModal] = useState(false);
  const [celebrationBanner, setCelebrationBanner] = useState<string | null>(null);

  // Active Job for GPS Map Tracking
  const trackingJob = jobs.find(j => j.status === 'in_transit') || jobs[0];

  // Helper: add notification
  const addNotification = (title: string, desc: string) => {
    const newN = {
      id: 'n-' + Date.now(),
      title,
      desc,
      time: 'Just now',
      read: false,
    };
    setNotifications(prev => [newN, ...prev]);
  };

  // Handler for Card 1 Client "Post Cargo - Free" submission
  const handlePostCargoSuccess = (newJob: Job) => {
    setJobs(prev => [newJob, ...prev]);
    setCurrentRole('client');
    setActiveTab('dashboard');
    setShowClientPostCargoModal(false);

    fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob),
    }).catch(() => {});

    // Requirement: After registration, show tutorial tooltip:
    // For Client: "Your cargo posted! Transporters will bid in 5 mins, check bell icon 🔔"
    setTutorialTooltip({
      type: 'client',
      message: 'Your cargo posted! Transporters will bid in 5 mins, check bell icon 🔔',
      actionText: 'Check Bell Icon 🔔',
      onAction: () => {
        // Notification bell ready
      }
    });

    addNotification(
      'Your cargo posted! 🔔',
      `Transporters will bid on "${newJob.title}" in 5 mins, check bell icon 🔔.`
    );
  };

  // Handler for Card 2 Transporter "Find Loads & Bid" registration
  const handleRegisterTransporter = (tData: {
    name: string;
    phone: string;
    companyName: string;
    nin: string;
    truckType: Vehicle['type'];
    plateNumber: string;
    drivingPermitFile?: string;
    nationalIdFile?: string;
    logbookFile?: string;
    truckPhotoFile?: string;
    additionalVehicles?: Array<{
      type: Vehicle['type'];
      plateNumber: string;
      capacityTons?: number;
      name?: string;
      logbookNumber?: string;
    }>;
  }) => {
    const newTransporterId = 'trans-' + Date.now().toString().slice(-4);
    const newVehId = 'veh-' + Date.now().toString().slice(-4);

    const primaryVehicle: Vehicle = {
      id: newVehId,
      transporterId: newTransporterId,
      type: tData.truckType,
      name: `${tData.truckType.replace('_', ' ').toUpperCase()} Commercial Hauler`,
      plateNumber: tData.plateNumber,
      capacityTons: 10,
      availableUnits: 1,
      currentLocation: {
        name: 'Kampala Logistics Base',
        lat: 0.3476,
        lng: 32.5825,
      },
      ratePerKmUGX: 4500,
      photoUrl: tData.truckPhotoFile || '/src/assets/images/maximus_hero_truck_1790435606454.jpg',
    };

    const extraVehicles: Vehicle[] = (tData.additionalVehicles || []).map((extra, idx) => ({
      id: `veh-${Date.now().toString().slice(-4)}-${idx + 1}`,
      transporterId: newTransporterId,
      type: extra.type,
      name: extra.name || `${extra.type.replace('_', ' ').toUpperCase()} Commercial Hauler`,
      plateNumber: extra.plateNumber,
      capacityTons: extra.capacityTons || 15,
      availableUnits: 1,
      currentLocation: {
        name: 'Uganda Regional Logistics Depot',
        lat: 0.3476 + (idx * 0.05),
        lng: 32.5825 + (idx * 0.05),
      },
      ratePerKmUGX: 4500,
      photoUrl: '/src/assets/images/maximus_hero_truck_1790435606454.jpg',
    }));

    const allFleetVehicles = [primaryVehicle, ...extraVehicles];

    const newTransporter: Transporter = {
      id: newTransporterId,
      name: tData.name,
      companyName: tData.companyName,
      phone: tData.phone,
      maskedPhone: tData.phone.replace(/(\d{3})\d{3}(\d{3})/, '$1***$2'),
      email: tData.name.toLowerCase().replace(/\s+/g, '.') + '@freight.ug',
      avatarUrl: tData.truckPhotoFile || '/src/assets/images/transporter_profile_1790435633148.jpg',
      rating: 5.0,
      totalTrips: 0,
      loyaltyPoints: 100,
      badges: ['New Carrier', 'Bank-Grade KYC Applicant', `${allFleetVehicles.length} Trucks Registered`],
      kycStatus: 'pending',
      nin: tData.nin,
      kycDocs: {
        drivingLicense: Boolean(tData.drivingPermitFile),
        vehicleLogbook: Boolean(tData.logbookFile),
        commercialInsurance: true,
        nationalId: Boolean(tData.nationalIdFile),
        truckPhoto: Boolean(tData.truckPhotoFile),
        nationalIdUrl: tData.nationalIdFile,
        drivingPermitUrl: tData.drivingPermitFile,
        logbookUrl: tData.logbookFile,
        truckPhotoUrl: tData.truckPhotoFile,
      },
      payoutDetails: {
        mobileMoneyNumber: tData.phone,
        mobileMoneyNetwork: 'MTN',
        bankName: 'Stanbic Bank Uganda',
        bankAccountNumber: '9030018472910',
        accountName: tData.name,
      },
      vehicles: allFleetVehicles,
      isAvailable: true,
      status: 'active',
      currentLocation: {
        lat: 0.3476,
        lng: 32.5825,
        address: 'Kampala Central Logistics Base',
      },
    };

    setTransporters(prev => [newTransporter, ...prev]);
    setCurrentRole('transporter');
    setActiveTab('dashboard');
    setShowTransporterRegisterModal(false);

    fetch('/api/transporters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTransporter),
    }).catch(() => {});

    addNotification(
      'Welcome to Maximus Freight! 🚚',
      `Registered ${allFleetVehicles.length} truck${allFleetVehicles.length > 1 ? 's' : ''} to your fleet. View loads and submit bids.`
    );
  };

  // Handlers for Job Updates
  const handleUpdateJob = (updatedJob: Job) => {
    setJobs(prev => {
      const exists = prev.some(j => j.id === updatedJob.id);
      return exists ? prev.map(j => j.id === updatedJob.id ? updatedJob : j) : [updatedJob, ...prev];
    });
    fetch(`/api/jobs/${encodeURIComponent(updatedJob.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedJob),
    }).catch(() => {});
  };

  const handleUpdateJobStatus = (jobId: string, newStatus: Job['status']) => {
    setJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          status: newStatus,
          currentGps: newStatus === 'in_transit' ? {
            lat: 0.4479,
            lng: 33.2026,
            lastUpdated: 'Just now (Jinja - Kampala Highway)',
            progressPercent: 25,
          } : j.currentGps,
        };
      }
      return j;
    }));
    addNotification(`Trip Status Updated`, `Shipment #${jobId} status is now ${newStatus.replace('_', ' ').toUpperCase()}`);
  };

  const handleSimulateGps = async (jobId: string) => {
    const waypoints = [
      { lat: 0.4479, lng: 33.2026, loc: 'Jinja Nile Bridge', speed: 58 },
      { lat: 0.4120, lng: 33.0500, loc: 'Mabira Forest Road', speed: 64 },
      { lat: 0.3950, lng: 32.8800, loc: 'Lugazi Highway', speed: 52 },
      { lat: 0.3544, lng: 32.7523, loc: 'Mukono Bypass', speed: 46 },
      { lat: 0.3600, lng: 32.6650, loc: 'Namanve Industrial ICD', speed: 38 },
      { lat: 0.3476, lng: 32.5825, loc: 'Nakawa Kampala Core', speed: 28 },
    ];

    let chosenWp = waypoints[0];

    setJobs(prev => prev.map(j => {
      if (j.id === jobId && j.currentGps) {
        const nextProgress = Math.min(95, j.currentGps.progressPercent + 20);
        const wpIdx = Math.min(waypoints.length - 1, Math.floor((nextProgress / 100) * waypoints.length));
        chosenWp = waypoints[wpIdx];
        return {
          ...j,
          currentGps: {
            lat: chosenWp.lat,
            lng: chosenWp.lng,
            progressPercent: nextProgress,
            lastUpdated: `Just now (${chosenWp.loc} · ${chosenWp.speed} km/h)`,
          }
        };
      }
      return j;
    }));

    try {
      await fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          lat: chosenWp.lat,
          lng: chosenWp.lng,
          speed: chosenWp.speed,
          status: 'delivering',
          lastSeenLocationName: chosenWp.loc,
        }),
      });
    } catch {
      // offline fallback
    }

    addNotification('GPS Route Ping', `Driver advancing along corridor (${chosenWp.loc}). Telemetry refreshed.`);
  };

  // Escrow funding success
  const handleEscrowSuccess = (transaction: EscrowTransaction) => {
    setEscrows(prev => [transaction, ...prev]);
    setJobs(prev => prev.map(j => {
      if (j.id === transaction.jobId) {
        return {
          ...j,
          status: 'booked',
          escrowStatus: 'held',
          escrowTransactionId: transaction.id,
        };
      }
      return j;
    }));
    setActiveEscrowJob(null);
    addNotification(
      'Escrow Funded Successfully',
      `${transaction.totalAmountUGX.toLocaleString()} UGX locked under reference ${transaction.referenceNumber}.`
    );
  };

  // Proof of Delivery submitted by driver -> awaits Super Admin marksentongo07@gmail.com approval
  const handleConfirmPOD = (podData: { recipientName: string; signatureDataUrl: string; confirmationNote: string }) => {
    if (!activePODJob) return;
    const targetJobId = activePODJob.id;
    const assignedTransporterId = activePODJob.assignedTransporterId || 'trans-001';

    // Update job to delivered with pending admin approval
    setJobs(prev => prev.map(j => {
      if (j.id === targetJobId) {
        return {
          ...j,
          status: 'delivered',
          payoutStatus: 'pending_admin_approval',
          proofOfDelivery: {
            recipientName: podData.recipientName,
            signatureDataUrl: podData.signatureDataUrl,
            confirmationNote: podData.confirmationNote,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
            confirmedByAdmin: false,
          }
        };
      }
      return j;
    }));

    // Award transporter loyalty points (+150 pts)
    setTransporters(prev => prev.map(t => {
      if (t.id === assignedTransporterId) {
        return {
          ...t,
          loyaltyPoints: t.loyaltyPoints + 150,
          totalTrips: t.totalTrips + 1,
        };
      }
      return t;
    }));

    setActivePODJob(null);
    setCelebrationBanner('Cargo delivered! POD signature captured. Awaiting confirmation by marksentongo07@gmail.com.');
    setTimeout(() => setCelebrationBanner(null), 6000);

    addNotification('POD Submitted by Driver', `Trip #${targetJobId} POD submitted. Awaiting Super Admin marksentongo07@gmail.com approval.`);
  };

  // Admin marksentongo07@gmail.com confirms POD
  const handleConfirmPODByAdmin = (jobId: string) => {
    setJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          proofOfDelivery: {
            recipientName: j.proofOfDelivery?.recipientName || 'Verified Consignee',
            timestamp: j.proofOfDelivery?.timestamp || new Date().toISOString().replace('T', ' ').slice(0, 16),
            confirmationNote: j.proofOfDelivery?.confirmationNote || 'Delivery certified and confirmed by Super Admin.',
            photoUrl: j.proofOfDelivery?.photoUrl,
            signatureDataUrl: j.proofOfDelivery?.signatureDataUrl,
            confirmedByAdmin: true,
            confirmedByAdminEmail: 'marksentongo07@gmail.com',
            confirmedAt: new Date().toISOString(),
          },
          payoutStatus: 'ready_for_payout',
        };
      }
      return j;
    }));
    addNotification('POD Approved by marksentongo07@gmail.com', `Trip #${jobId} POD confirmed. Driver payout button unlocked.`);
  };

  // Super Admin executes driver payout (Mobile Money or Bank Transfer) with payment proof
  const handleExecuteDriverPayout = (jobId: string, payoutData: any) => {
    setJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          payoutStatus: 'paid',
          escrowStatus: 'released',
          payoutTransaction: {
            method: payoutData.method,
            amountUGX: payoutData.amountUGX,
            recipientName: payoutData.recipientName,
            recipientPhoneOrAccount: payoutData.recipientPhoneOrAccount,
            networkOrBank: payoutData.networkOrBank,
            proofUrl: payoutData.proofUrl,
            proofReference: payoutData.proofReference,
            approvedBy: currentUserEmail,
            paidAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            notes: payoutData.notes,
          }
        };
      }
      return j;
    }));

    // Release escrow ledger entry
    setEscrows(prev => prev.map(e => {
      if (e.jobId === jobId) {
        return {
          ...e,
          status: 'released',
          releasedAt: new Date().toISOString(),
        };
      }
      return e;
    }));

    addNotification(
      `Driver Payout Disbursed (${formatMoney(payoutData.amountUGX, currency)})`,
      `Settlement transferred to ${payoutData.recipientName} via ${payoutData.method === 'MOBILE_MONEY' ? 'Mobile Money' : 'Bank Transfer'}. Ref: ${payoutData.proofReference}`
    );
  };

  // Driver updates payout & banking details
  const handleUpdateTransporterPayoutDetails = (updatedDetails: Transporter['payoutDetails']) => {
    setTransporters(prev => prev.map((t, idx) => {
      if (idx === 0 || t.id === 'trans-001') {
        return {
          ...t,
          payoutDetails: updatedDetails,
        };
      }
      return t;
    }));
    addNotification('Payout Details Saved', 'Driver mobile money & bank account details updated for escrow settlements.');
  };

  // New Job Posted
  const handlePostJob = (newJob: Job) => {
    setJobs(prev => [newJob, ...prev]);
    setShowPostJobModal(false);
    fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob),
    }).catch(() => {});
    addNotification('New Cargo Broadcasted', `"${newJob.title}" is live for quotes across Uganda.`);
  };

  // Dispute created
  const handleCreateDispute = (newDispute: Dispute) => {
    setDisputes(prev => [newDispute, ...prev]);
    setJobs(prev => prev.map(j => {
      if (j.id === newDispute.jobId) {
        return { ...j, status: 'disputed' };
      }
      return j;
    }));
    setActiveDisputeJob(null);
    addNotification('Dispute Opened', `Case #${newDispute.id} submitted for Super Admin arbitration.`);
  };

  // Dispute resolved by Super Admin
  const handleResolveDispute = (disputeId: string, resolution: 'refund_client' | 'pay_transporter', notes: string) => {
    setDisputes(prev => prev.map(d => {
      if (d.id === disputeId) {
        return {
          ...d,
          status: resolution === 'refund_client' ? 'resolved_refund_client' : 'resolved_pay_transporter',
          resolutionNotes: notes,
          resolvedAt: new Date().toISOString(),
        };
      }
      return d;
    }));
    setActiveDisputeRecord(null);
    addNotification('Dispute Arbitrated', `Maximus Admin ruled: ${resolution.replace('_', ' ').toUpperCase()}`);
  };

  // Rate transporter
  const handleRateTransporter = (jobId: string, rating: number, comment: string) => {
    setJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          review: { rating, comment, createdAt: new Date().toISOString() }
        };
      }
      return j;
    }));
    addNotification('Rating Recorded', `Thank you for rating carrier with ⭐${rating} stars.`);
  };

  // Transporter adds vehicle
  const handleAddVehicle = (newVeh: Vehicle) => {
    setTransporters(prev => prev.map(t => {
      if (t.id === newVeh.transporterId) {
        return {
          ...t,
          vehicles: [...t.vehicles, newVeh],
        };
      }
      return t;
    }));
    addNotification('Fleet Vehicle Added', `${newVeh.name} (${newVeh.plateNumber}) listed on live map.`);
  };

  // Toggle Transporter status (Active / Suspended)
  const handleToggleTransporterStatus = (tId: string) => {
    setTransporters(prev => prev.map(t => {
      if (t.id === tId) {
        const nextStatus = t.status === 'active' ? 'suspended' : 'active';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  // Update KYC status
  const handleUpdateKYCStatus = (tId: string, newStatus: 'verified' | 'pending' | 'rejected') => {
    setTransporters(prev => prev.map(t => {
      if (t.id === tId) {
        return { ...t, kycStatus: newStatus };
      }
      return t;
    }));
  };

  const primaryTransporter = transporters[0];

  const [showManageICDsModal, setShowManageICDsModal] = useState(false);
  const [preselectedICD, setPreselectedICD] = useState<ICD | null>(null);

  const handleSaveICDs = (updated: ICD[]) => {
    setIcds(updated);
    saveStoredICDs(updated);
    addNotification('ICD Registry Updated', `Updated storage rates and GPS parameters for ${updated.length} ICDs.`);
  };

  const handleTabChange = (tab: string) => {
    if (tab === 'admin') {
      const localRole = typeof window !== 'undefined' ? localStorage.getItem('maximus_role') : null;
      if (localRole === 'super_admin' || isServerSuperAdmin) {
        setIsAdminPortalActive(true);
        window.history.pushState({}, '', '/maximus-admin-2026-secure');
      } else {
        setShowAdminQuickModal(true);
      }
      return;
    }
    if (tab === 'services') {
      navigateTo('/directory');
    } else if (tab === 'gps_radar' || tab === 'gps_tracking' || tab === 'map') {
      setActiveTab(tab);
      window.history.pushState({}, '', '/gps');
    } else if (tab === 'disputes') {
      navigateTo('/disputes');
    } else if (tab === 'ops') {
      navigateTo('/ops');
    } else if (tab === 'post_job') {
      navigateTo('/post-job');
    } else {
      setActiveTab(tab);
      setRouteJobId(null);
      setRouteRoomId(null);
      window.history.pushState({}, '', '/');
    }
  };

  // Helper to resolve job & provider from /negotiate/:roomId
  const resolveRoomDetails = (roomId: string) => {
    const sortedJobs = [...jobs].sort((a, b) => b.id.length - a.id.length);
    for (const j of sortedJobs) {
      if (roomId.startsWith(j.id + '-')) {
        const pId = roomId.slice(j.id.length + 1);
        const offer = j.offers.find(o => o.transporterId === pId || o.id === roomId || o.id === pId);
        const dirProv = REAL_SERVICE_PROVIDERS.find(p => p.id === pId);
        return {
          job: j,
          providerId: pId,
          providerName: offer?.transporterName || dirProv?.name || 'Verified Provider',
          providerPhone: offer?.transporterPhone || dirProv?.phone || '+256 782 994 321',
        };
      }
    }
    const provIdx = roomId.indexOf('-prov-');
    if (provIdx > 0) {
      const jId = roomId.slice(0, provIdx);
      const pId = roomId.slice(provIdx + 1);
      const j = jobs.find(item => item.id === jId);
      const offer = j?.offers.find(o => o.transporterId === pId);
      return {
        job: j,
        providerId: pId,
        providerName: offer?.transporterName || 'Verified Provider',
        providerPhone: offer?.transporterPhone || '+256 782 994 321',
      };
    }
    return { job: undefined, providerId: roomId, providerName: 'Verified Provider', providerPhone: '' };
  };

  // Start direct secret negotiation from Services Directory
  const handleStartDirectSecretNegotiation = async (provider: ServiceProviderItem) => {
    const storedPhone = (typeof window !== 'undefined' && localStorage.getItem('maximus_verified_phone')) || '+256 701 982345';
    if (typeof window !== 'undefined' && !localStorage.getItem('maximus_verified_phone')) {
      localStorage.setItem('maximus_verified_phone', storedPhone);
    }

    const consultJobId = `job-quote-${Date.now().toString().slice(-5)}`;
    const consultJob: Job = {
      id: consultJobId,
      title: `Direct Quote & Logistics Request with ${provider.name}`,
      clientId: 'client-' + Date.now(),
      clientName: 'MAXIMUS Client',
      clientPhone: storedPhone,
      cargoDescription: `Direct secret consultation with ${provider.name} (${provider.categoryLabel}) — ${provider.location}.`,
      weightTons: 20,
      category: 'General Freight',
      pickupLocation: { name: 'Mombasa Port CFS, Kenya', address: 'Mombasa Port', lat: -4.0435, lng: 39.6682 },
      deliveryLocation: { name: 'Kampala ICD, Uganda', address: 'Kampala ICD', lat: 0.3476, lng: 32.5825 },
      estimatedDistanceKm: 1160,
      marketPriceEstimateUGX: 4500000,
      adminFeeUGX: 360000,
      clientBudgetUGX: 4500000,
      isNegotiable: true,
      desiredVehicleType: 'semi_trailer_40ft',
      status: 'negotiating',
      pickupDate: 'Immediate',
      escrowStatus: 'none',
      createdAt: 'Just now',
      offers: [
        {
          id: `${consultJobId}-${provider.id}`,
          jobId: consultJobId,
          transporterId: provider.id,
          transporterName: provider.name,
          transporterPhone: provider.phone,
          transporterRating: 4.9,
          vehicleOffered: provider.profession,
          offeredPriceUGX: 4500000,
          isNegotiable: true,
          status: 'pending',
          createdAt: 'Just now',
          messages: [
            {
              id: 'm-init-' + Date.now(),
              senderRole: 'client',
              senderName: 'MAXIMUS Client',
              message: `Hello ${provider.name}, I would like to request a confidential quote for freight / customs clearance along the Mombasa – Kampala corridor.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              proposedPriceUGX: 4500000,
              isConfidentialToPartiesAndAdmin: true,
            },
          ],
        },
      ],
    };

    setJobs(prev => [consultJob, ...prev]);
    try {
      await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consultJob),
      });
    } catch {
      // Offline fallback
    }

    navigateTo(`/negotiate/${consultJobId}-${provider.id}`);
  };

  // Live Stats for PhoneHomeHero
  const liveTrucksCount = transporters.reduce((sum, t) => sum + (t.vehicles?.length || 1), 0);
  const liveJobsDoneCount = jobs.filter(j => j.status === 'delivered').length;
  const liveEscrowSecuredUGX = escrows
    .filter(e => e.status === 'held' || e.status === 'released')
    .reduce((sum, e) => sum + e.totalAmountUGX, 0);

  // If on the secret admin route /maximus-admin-2026-secure, render the Secure Admin Lockdown Portal
  if (isAdminPortalActive) {
    return (
      <SecureAdminPortal
        jobs={jobs}
        transporters={transporters}
        escrows={escrows}
        disputes={disputes}
        currency={currency}
        language={language}
        onCurrencyChange={setCurrency}
        onInspectTransporter={(t) => setInspectKYCTransporter(t)}
        onExitPortal={() => {
          setIsAdminPortalActive(false);
          window.history.replaceState({}, '', '/');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070F1A] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Client-Side Quota Defense Top Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Offline Mode Banner (if active) */}
      {isOffline && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-300 px-4 py-2 text-xs text-center flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <span>
            <strong>Offline Mode Enabled:</strong> Waypoint caches and delivery manifests available without cellular data.
          </span>
        </div>
      )}

      {/* Celebration Notification Toast */}
      {celebrationBanner && (
        <div className="fixed top-20 right-4 z-50 bg-emerald-500 text-slate-950 px-5 py-3 rounded-2xl shadow-2xl font-bold text-xs flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-slate-950" />
          <span>{celebrationBanner}</span>
        </div>
      )}

      {/* Tutorial Tooltip for Shippers / Drivers */}
      <TutorialTooltip
        data={tutorialTooltip}
        onClose={() => setTutorialTooltip(null)}
      />

      {/* Main Top Navigation conforming to Top Bar Contract */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        currency={currency}
        onCurrencyChange={setCurrency}
        language={language}
        onLanguageChange={setLanguage}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isOffline={isOffline}
        onToggleOffline={() => setIsOffline(!isOffline)}
        onOpenLegal={() => setShowLegalModal(true)}
        onOpenPostJob={() => {
          setShowClientPostCargoModal(true);
        }}
        notifications={notifications}
        onMarkNotificationsRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
        userEmail={currentUserEmail}
        onOpenAdminAccess={() => setShowAdminQuickModal(true)}
        onOpenAdminSecure={() => {
          setIsAdminPortalActive(true);
          window.history.pushState({}, '', '/maximus-admin-2026-secure');
        }}
        onOpenBrandInsignia={() => setShowBrandInsigniaModal(true)}
        onOpenWallet={() => setShowCustomerWalletModal(true)}
      />

      {/* Main Viewport Content */}
      <main className="relative z-[1] flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* TABS: STRICTLY CONTROLLED PER PERSONA (Client sees GPS Radar, My Jobs, Post Cargo, Disputes; Transporter sees Available Loads, My Bids, GPS Tracking, Disputes) */}

        {/* 1. DASHBOARD / HOME / JOBS VIEW */}
        {(activeTab === 'dashboard' || activeTab === 'my_jobs' || activeTab === 'available_loads' || activeTab === 'my_bids') && (
          <div className="space-y-6">
            
            {/* Phone-First Hero Portal (maximus.link) */}
            <PhoneHomeHero
              currency={currency}
              language={language}
              trucksCount={liveTrucksCount}
              jobsDoneCount={liveJobsDoneCount}
              escrowSecuredUGX={liveEscrowSecuredUGX}
              onNeedTransport={() => navigateTo('/post-job')}
              onOfferServices={() => navigateTo('/directory')}
              onBrowseDirectory={() => navigateTo('/directory')}
              onOpenGpsRadar={() => handleTabChange('gps_radar')}
              onOpenOpsHub={() => navigateTo('/ops')}
            />

            {/* 2 Big Cards Side-by-Side: Card 1 (I NEED A TRUCK) + Card 2 (I HAVE A TRUCK) */}
            <DualHeroCards
              currency={currency}
              onPostCargoClick={() => setShowClientPostCargoModal(true)}
              onFindLoadsClick={() => setShowTransporterRegisterModal(true)}
            />

            {currentRole === 'client' && (
              <ClientDashboard
                jobs={jobs}
                currency={currency}
                language={language}
                onOpenPostJob={() => setShowClientPostCargoModal(true)}
                onOpenNegotiation={(j) => setActiveNegotiationJob(j)}
                onOpenEscrow={(j) => setActiveEscrowJob(j)}
                onOpenPOD={(j) => setActivePODJob(j)}
                onOpenInvoice={(j) => setActiveInvoiceJob(j)}
                onOpenDispute={(j) => {
                  setActiveDisputeJob(j);
                  setActiveDisputeRecord(null);
                }}
                onRateTransporter={handleRateTransporter}
                onOpenWallet={() => setShowCustomerWalletModal(true)}
              />
            )}

            {currentRole === 'transporter' && (
              <TransporterDashboard
                transporter={primaryTransporter}
                allJobs={jobs}
                currency={currency}
                language={language}
                icds={icds}
                userEmail="fleet@maximus.ug"
                onUpdateJobStatus={handleUpdateJobStatus}
                onSimulateGpsProgress={handleSimulateGps}
                onOpenNegotiation={(j) => setActiveNegotiationJob(j)}
                onOpenPOD={(j) => setActivePODJob(j)}
                onOpenInvoice={(j) => setActiveInvoiceJob(j)}
                onOpenEcoRoute={(j) => setActiveEcoRouteJob(j)}
                onAddVehicle={handleAddVehicle}
                onOpenKYC={() => setInspectKYCTransporter(primaryTransporter)}
                onUpdatePayoutDetails={handleUpdateTransporterPayoutDetails}
                onConfirmPODByAdmin={handleConfirmPODByAdmin}
                onExecuteDriverPayout={handleExecuteDriverPayout}
                onSwitchToAdminVerify={() => {}}
                onApproveDriverKYC={(tId) => handleUpdateKYCStatus(tId, 'verified')}
              />
            )}
          </div>
        )}

        {/* 1B. POST CARGO PAGE (/post-job) -> Generates active /job/:id link */}
        {activeTab === 'post_job' && (
          <PhonePostJobPage
            currency={currency}
            language={language}
            onJobCreated={(newJob) => {
              setJobs(prev => [newJob, ...prev.filter(j => j.id !== newJob.id)]);
              addNotification(
                'Private Job Link Live',
                `Shareable bidding link created for "${newJob.title}".`
              );
            }}
            onOpenJobLink={(jobId) => navigateTo(`/job/${jobId}`)}
            onBackToHome={() => navigateTo('/')}
          />
        )}

        {/* 1C. JOB DETAILS & BLIND BIDDING PAGE (/job/:jobId) */}
        {activeTab === 'job_details' && (() => {
          const matchedJob = jobs.find(j => j.id === routeJobId);
          if (!matchedJob) {
            return (
              <div className="max-w-lg mx-auto p-8 rounded-3xl bg-[#0E1E33] border border-white/10 text-center space-y-4">
                <h2 className="text-xl font-black text-white">
                  {loadingRouteData ? 'Loading Shipment Link...' : `Shipment #${routeJobId} Not Found`}
                </h2>
                <p className="text-xs text-slate-400">
                  {loadingRouteData
                    ? 'Fetching encrypted job details from MAXIMUS Corridor Dispatch...'
                    : 'This freight link may have expired or been removed.'}
                </p>
                <button
                  onClick={() => navigateTo('/')}
                  className="px-5 py-2.5 bg-[#C9A86A] text-slate-950 font-bold text-xs rounded-xl"
                >
                  Back to Home
                </button>
              </div>
            );
          }
          return (
            <PhoneJobDetailsPage
              job={matchedJob}
              currency={currency}
              language={language}
              isAdmin={currentRole === 'admin' || isServerSuperAdmin}
              onStartNegotiation={(updatedJob, providerId) => {
                handleUpdateJob(updatedJob);
                navigateTo(`/negotiate/${updatedJob.id}-${providerId}`);
              }}
              onUpdateJob={handleUpdateJob}
              onBack={() => navigateTo('/')}
            />
          );
        })()}

        {/* 1D. SECRET 2-PARTY NEGOTIATION ROOM (/negotiate/:roomId) */}
        {activeTab === 'negotiate' && routeRoomId && (() => {
          const room = resolveRoomDetails(routeRoomId);
          if (!room.job) {
            return (
              <div className="max-w-lg mx-auto p-8 rounded-3xl bg-[#0E1E33] border border-white/10 text-center space-y-4">
                <h2 className="text-xl font-black text-white">
                  {loadingRouteData ? 'Unlocking Secret Negotiation Room...' : 'Negotiation Room Not Found'}
                </h2>
                <p className="text-xs text-slate-400">
                  {loadingRouteData
                    ? 'Verifying bilateral channel keys...'
                    : 'Check your room link or return to the MAXIMUS directory.'}
                </p>
                <button
                  onClick={() => navigateTo('/')}
                  className="px-5 py-2.5 bg-[#C9A86A] text-slate-950 font-bold text-xs rounded-xl"
                >
                  Back to Home
                </button>
              </div>
            );
          }
          return (
            <SecretNegotiationRoom
              job={room.job}
              providerId={room.providerId}
              providerName={room.providerName}
              providerPhone={room.providerPhone}
              isAdmin={currentRole === 'admin' || isServerSuperAdmin}
              currency={currency}
              language={language}
              onUpdateJob={handleUpdateJob}
              onOpenEscrow={(j) => setActiveEscrowJob(j)}
              onBack={() => navigateTo(`/job/${room.job!.id}`)}
            />
          );
        })()}

        {/* 2. GPS RADAR (CLIENT: HIS TRUCK ONLY) OR GPS TRACKING (TRANSPORTER) */}
        {(activeTab === 'gps_radar' || activeTab === 'gps_tracking' || activeTab === 'map') && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-bold text-white tracking-tight">
                  {currentRole === 'client' ? 'GPS Radar — Consignment Telemetry' : 'Transporter Corridor GPS Tracking'}
                </h2>
                <p className="text-[14px] text-white/60 leading-6">
                  {currentRole === 'client' 
                    ? 'Dedicated live satellite tracking for your active shipment only.' 
                    : 'Real-time navigation and breadcrumb updates along East African transit corridors.'}
                </p>
              </div>
              <div className="text-xs text-white font-medium bg-slate-700 px-3.5 py-1.5 rounded-full border border-white/10">
                {currentRole === 'client' ? 'Authorized Consignment Tracking' : 'Fleet Telemetry Active'}
              </div>
            </div>

            <LiveTransportMap
              transporters={transporters}
              activeJob={currentRole === 'client' ? trackingJob : null}
              language={language}
              onSelectTransporter={(t) => setInspectKYCTransporter(t)}
              onDirectBook={() => {
                setShowClientPostCargoModal(true);
              }}
            />
          </div>
        )}

        {/* 3. DISPUTE ARBITRATION CENTER */}
        {activeTab === 'disputes' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-[18px] font-bold text-white tracking-tight">Maximus Dispute Arbitration Center</h2>
                <p className="text-[14px] text-white/60 leading-6">
                  Neutral mediation for transit delays, damage claims, and escrow release adjudications
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {disputes.map((disp) => (
                <div key={disp.id} className="bg-[#1a2a3f] border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-rose-400">Case #{disp.id}</span>
                        <span className="text-white/60">· Claimant: {disp.openerName}</span>
                      </div>
                      <h4 className="text-[18px] font-bold text-white mt-1">{disp.jobTitle}</h4>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-slate-700 text-white border border-white/10">
                      {disp.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 text-[14px] leading-6 text-white/80">
                    <strong className="text-rose-300 block mb-1">Issue: {disp.reason}</strong>
                    {disp.description}
                  </div>

                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="text-white font-semibold">
                      Escrow At Stake: <span className="text-orange-400 font-bold">{disp.amountAtStakeUGX.toLocaleString()} UGX</span>
                    </span>
                    <button
                      onClick={() => {
                        setActiveDisputeRecord(disp);
                        setActiveDisputeJob(null);
                      }}
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl border border-white/10 transition-colors"
                    >
                      View Case Evidence
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. SERVICES DIRECTORY & REAL CONTACTS DATABASE (/services & /directory) */}
        {activeTab === 'services' && (
          <ServicesMarketplace
            currency={currency}
            language={language}
            onSelectHaulageCore={() => handleTabChange('dashboard')}
            jobs={jobs}
            transporters={transporters}
            onOpenNegotiation={(job) => setActiveNegotiationJob(job)}
            onStartDirectSecretNegotiation={handleStartDirectSecretNegotiation}
            onAddJob={(newJob) => handlePostJob(newJob)}
            onAddTransporter={(newTrans) => setTransporters(prev => [newTrans, ...prev])}
            isAdmin={currentRole === 'admin' || isServerSuperAdmin}
            initialProviderId={directoryProviderId}
          />
        )}

        {/* 5. FREIGHT OPS HUB: RATES, CALCULATORS, DOCUMENT AI, TRIAGE, WORKFLOWS & AUDIT (/ops, /rates, /document-ai) */}
        {activeTab === 'ops' && (
          <FreightOpsHub
            jobs={jobs}
            initialTab={opsInitialTab}
            onJobCreated={(newJob) => {
              setJobs(prev => [newJob, ...prev.filter(j => j.id !== newJob.id)]);
              addNotification(
                'Document AI Job Created',
                `Live cargo job #${newJob.id} created after review.`
              );
            }}
            onOpenJob={(jobId) => navigateTo(`/job/${jobId}`)}
            onUseRateForPostJob={(rate, total, formula) => {
              addNotification(
                'Rate Selected',
                `${rate.name}: ${rate.currency} ${total.toLocaleString()} (${formula})`
              );
              navigateTo('/post-job');
            }}
            onBack={() => navigateTo('/')}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#0B192C] text-slate-400 text-xs py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowBrandInsigniaModal(true)}
              className="flex items-center gap-2 hover:opacity-95 transition-all group cursor-pointer text-left focus:outline-none"
              title="Inspect MAXIMUS Imperial Insignia & Brand Assets"
            >
              <Logo size={26} className="w-6.5 h-6.5 shadow-sm group-hover:scale-110 transition-transform" />
              <span className="font-black text-white tracking-wider group-hover:text-[#F3DE9C] transition-colors">
                MAXIMUS
              </span>
            </button>
            <span className="text-slate-500">·</span>
            <span className="text-[11px] text-slate-400">
              ©{' '}
              <button 
                onClick={() => setShowAdminQuickModal(true)} 
                className="hover:text-amber-400 font-mono underline decoration-slate-600 hover:decoration-amber-400 cursor-pointer"
                title="Admin Access (Owner Login)"
              >
                2026
              </button>{' '}
              MAXIMUS Global Transport Link · {t('footerPlatformDesc', language)}
            </span>
          </div>

          <div className="flex items-center gap-5 text-slate-400 flex-wrap">
            <button 
              onClick={() => setShowBrandInsigniaModal(true)} 
              className="text-[#FFEAA8] hover:text-white transition-colors font-medium flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C9A86A]/10 border border-[#C9A86A]/30 hover:bg-[#C9A86A]/20 cursor-pointer"
              title="View 24K Gold Bullion Logo, 3D Render & Vector Assets"
            >
              <span className="text-amber-400 text-xs">✦</span>
              <span>Imperial Brand Insignia</span>
            </button>
            <button onClick={() => handleTabChange('services')} className="hover:text-[#C9A86A] transition-colors font-medium">
              Services Directory
            </button>
            <button onClick={() => setShowLegalModal(true)} className="hover:text-amber-400 transition-colors">
              {t('limitationLiability', language)}
            </button>
            <button onClick={() => handleTabChange('disputes')} className="hover:text-amber-400 transition-colors">
              {t('disputeCenter', language)}
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}

      {/* 1. Post a Job Modal */}
      {showPostJobModal && (
        <PostJobModal
          currency={currency}
          icds={icds}
          initialICD={preselectedICD}
          onClose={() => {
            setShowPostJobModal(false);
            setPreselectedICD(null);
          }}
          onSubmitJob={handlePostJob}
        />
      )}

      {/* 1b. Manage ICDs & Storage Fees Modal */}
      {showManageICDsModal && (
        <ManageICDsModal
          icds={icds}
          currency={currency}
          onClose={() => setShowManageICDsModal(false)}
          onSaveICDs={handleSaveICDs}
        />
      )}

      {/* 2. Negotiation Chat Modal */}
      {activeNegotiationJob && (
        <NegotiationChatModal
          job={activeNegotiationJob}
          currentRole={currentRole}
          currency={currency}
          language={language}
          historicalJobs={jobs}
          isAdminMode={currentRole === 'admin' || isServerSuperAdmin}
          onClose={() => setActiveNegotiationJob(null)}
          onUpdateJob={handleUpdateJob}
          onOpenEscrow={(jobToFund) => {
            setActiveNegotiationJob(null);
            setActiveEscrowJob(jobToFund);
          }}
        />
      )}

      {/* 3. Escrow Payment Checkout Modal */}
      {activeEscrowJob && (
        <EscrowPaymentModal
          job={activeEscrowJob}
          currency={currency}
          onClose={() => setActiveEscrowJob(null)}
          onPaymentSuccess={handleEscrowSuccess}
        />
      )}

      {/* 4. Proof of Delivery & Digital Signature Modal */}
      {activePODJob && (
        <ProofOfDeliveryModal
          job={activePODJob}
          currency={currency}
          onClose={() => setActivePODJob(null)}
          onConfirmDelivery={handleConfirmPOD}
        />
      )}

      {/* 5. Printable Invoice Modal */}
      {activeInvoiceJob && (
        <InvoiceModal
          job={activeInvoiceJob}
          currency={currency}
          onClose={() => setActiveInvoiceJob(null)}
        />
      )}

      {/* 6. Dispute Modal */}
      {(activeDisputeJob || activeDisputeRecord) && (
        <DisputeModal
          job={activeDisputeJob}
          dispute={activeDisputeRecord}
          currentRole={currentRole}
          currency={currency}
          onClose={() => {
            setActiveDisputeJob(null);
            setActiveDisputeRecord(null);
          }}
          onCreateDispute={handleCreateDispute}
          onResolveDispute={handleResolveDispute}
        />
      )}

      {/* 7. KYC Verification Modal */}
      {inspectKYCTransporter && (
        <KYCModal
          transporter={inspectKYCTransporter}
          isAdmin={currentRole === 'admin'}
          onClose={() => setInspectKYCTransporter(null)}
          onUpdateStatus={handleUpdateKYCStatus}
        />
      )}

      {/* 8. Legal Disclaimer Modal */}
      {showLegalModal && (
        <LegalDisclaimerModal
          onClose={() => setShowLegalModal(false)}
        />
      )}

      {/* 9. Google Maps Fuel-Efficient Route Modal */}
      {activeEcoRouteJob && (
        <FuelEfficientRouteModal
          job={activeEcoRouteJob}
          currency={currency}
          language={language}
          onClose={() => setActiveEcoRouteJob(null)}
          onApplyEcoRoute={(jobId) => {
            addNotification('Eco Route Applied', `Optimized fuel-efficient waypoints loaded into active driver GPS navigation.`);
          }}
        />
      )}

      {/* 10. Card 1 - Client Post Cargo Free Modal */}
      {showClientPostCargoModal && (
        <ClientPostCargoModal
          currency={currency}
          icds={icds}
          onClose={() => setShowClientPostCargoModal(false)}
          onSubmitJob={handlePostCargoSuccess}
        />
      )}

      {/* 11. Card 2 - Transporter Registration & Bank-Grade KYC Modal */}
      {showTransporterRegisterModal && (
        <TransporterRegisterModal
          onClose={() => setShowTransporterRegisterModal(false)}
          onRegisterTransporter={handleRegisterTransporter}
        />
      )}

      {/* 12. Owner Admin Access Quick Modal (triggered by 2026 click or logo 5x/long-press) */}
      {showAdminQuickModal && (
        <AdminAccessModal
          onClose={() => setShowAdminQuickModal(false)}
          onSuccess={() => {
            setShowAdminQuickModal(false);
            setIsServerSuperAdmin(true);
            setIsAdminPortalActive(true);
            window.history.pushState({}, '', '/maximus-admin-2026-secure');
          }}
        />
      )}

      {/* 13. Brand Insignia & Luxury Logo Showcase Modal */}
      {showBrandInsigniaModal && (
        <BrandInsigniaModal
          isOpen={showBrandInsigniaModal}
          onClose={() => setShowBrandInsigniaModal(false)}
        />
      )}

      {/* 14. FinTech Customer Wallet & Escrow Modal (Chipper Cash style for Trucking) */}
      {showCustomerWalletModal && (
        <CustomerWalletModal
          isOpen={showCustomerWalletModal}
          onClose={() => setShowCustomerWalletModal(false)}
          currency={currency}
          activeEscrowJobs={jobs.filter(j => j.status === 'in_transit' || j.status === 'delivered' || j.escrowStatus === 'held').map(j => ({
            id: j.id,
            title: j.title,
            origin: j.pickupLocation.name,
            destination: j.deliveryLocation.name,
            freightAmountUGX: j.agreedPriceUGX || j.marketPriceEstimateUGX,
            driverName: j.assignedTransporter?.name || 'Moses Ochen (Equator Freight)',
            driverPhone: j.assignedTransporter?.phone || '+256 788 341 629',
            driverNetwork: 'MTN',
            status: j.status,
          }))}
          onGoodsReceivedRelease={(jobId) => {
            handleConfirmPODByAdmin(jobId);
            addNotification('Goods Received & Payout Disbursed', `Trip #${jobId} confirmed. 90% auto-disbursed to driver MoMo.`);
          }}
        />
      )}

      {/* 15. Mobile PWA Add-to-Home-Screen Banner */}
      <PwaInstallBanner />

    </div>
  );
}
